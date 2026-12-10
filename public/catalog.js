(function () {
  const API_URL = "http://localhost:8080/api/books";

  const tableBody  = document.getElementById("books-body");
  const countText  = document.getElementById("book-count");
  const listError  = document.getElementById("books-error");
  const refreshBtn = document.getElementById("refresh-books");
  const form       = document.getElementById("book-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn  = document.getElementById("book-submit");
  const yearInput  = document.getElementById("book-year");

  yearInput.max = new Date().getFullYear();

  // Reads a JSON response; throws an Error with the server's message when the status is not 2xx
  async function readResponse(response) {
    let data = null;
    try {
      data = await response.json();
    } catch (err) {
      // not JSON
    }
    if (!response.ok) {
      throw new Error((data && data.error) || `The server answered with status ${response.status}.`);
    }
    return data;
  }

  function errorMessage(err) {
    // fetch() itself fails with a TypeError when the server cannot be reached
    if (err instanceof TypeError) {
      return "Could not reach the server. Start it with npm.cmd start and make sure it runs on port 8080.";
    }
    return err.message;
  }

  function cell(value, className) {
    const td = document.createElement("td");
    if (className) td.className = className;
    if (value === null || value === undefined || value === "") {
      td.textContent = "—";
      td.classList.add("kn-empty-value");
    } else {
      td.textContent = value;
    }
    return td;
  }

  function messageRow(text) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.className = "text-center text-body-secondary py-5";
    td.textContent = text;
    tr.appendChild(td);
    return tr;
  }

  function renderBooks(books, highlightId) {
    tableBody.replaceChildren();
    countText.textContent = books.length === 1 ? "1 book in the library" : `${books.length} books in the library`;

    if (books.length === 0) {
      tableBody.appendChild(messageRow("No books yet. Add the first one with the form."));
      return;
    }

    books.forEach(function (book) {
      const tr = document.createElement("tr");
      if (book.id === highlightId) tr.className = "kn-row-new";
      tr.append(
        cell(book.title, "kn-book-title"),
        cell(book.author),
        cell(book.publishedYear, "text-end"),
        cell(book.genre),
        cell(book.isbn, "kn-isbn"),
        cell(book.availableCopies, "text-end")
      );
      tableBody.appendChild(tr);
      if (book.id === highlightId) tr.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  // GET /api/books
  async function loadBooks(highlightId) {
    refreshBtn.disabled = true;
    listError.classList.add("d-none");
    try {
      const response = await fetch(API_URL);
      const data = await readResponse(response);
      renderBooks(data.books, highlightId);
    } catch (err) {
      listError.textContent = errorMessage(err);
      listError.classList.remove("d-none");
      countText.textContent = "Books could not be loaded.";
      tableBody.replaceChildren(messageRow("No data."));
    } finally {
      refreshBtn.disabled = false;
    }
  }

  function showFormStatus(type, text) {
    formStatus.className = `alert alert-${type}`;
    formStatus.textContent = text;
  }

  // POST /api/books
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    formStatus.className = "alert d-none";

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      form.querySelector(":invalid").focus();
      return;
    }

    const values = Object.fromEntries(new FormData(form));
    submitBtn.disabled = true;
    submitBtn.textContent = "Adding…";

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await readResponse(response);

      form.reset();
      form.classList.remove("was-validated");
      showFormStatus("success", `“${data.book.title}” was added to the catalog.`);
      await loadBooks(data.book.id);
    } catch (err) {
      showFormStatus("danger", errorMessage(err));
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Add book";
    }
  });

  refreshBtn.addEventListener("click", function () { loadBooks(); });

  loadBooks();
})();
