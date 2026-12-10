// Usage:
//   node test-fetch.js              GET all books, GET /api/books/1, GET /api/users/1
//   node test-fetch.js books        GET /api/books (all books)
//   node test-fetch.js books 2      GET /api/books/2
//   node test-fetch.js users 1      GET /api/users/1
//   node test-fetch.js add          POST /api/books with a sample book

const BASE_URL = "http://localhost:8080/api";

async function request(method, path, body) {
  const url = `${BASE_URL}/${path}`;
  try {
    const options = { method };
    if (body) {
      options.headers = { "Content-Type": "application/json" };
      options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);
    const data = await response.json();
    console.log(`${method} ${url} -> ${response.status}`);
    console.log(JSON.stringify(data));
  } catch (err) {
    console.error(`Request to ${url} failed. Is the server running on port 8080?`, err.message);
  }
}

async function main() {
  const [resource, id] = process.argv.slice(2);

  if (resource === "add") {
    await request("POST", "books", {
      title: "Zlatarovo zlato",
      author: "August Šenoa",
      publishedYear: 1871,
      genre: "Roman",
      availableCopies: 2,
    });
  } else if (resource) {
    await request("GET", id ? `${resource}/${id}` : resource);
  } else {
    await request("GET", "books");
    await request("GET", "books/1");
    await request("GET", "users/1");
  }
}

main();
