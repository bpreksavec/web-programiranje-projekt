const path = require("path");
const express = require("express");
const mysql = require("mysql2/promise");

const PORT = 8080;

const BOOK_COLUMNS = `id,
              title,
              author,
              isbn,
              published_year   AS publishedYear,
              genre,
              available_copies AS availableCopies,
              created_at       AS createdAt`;

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "knjigos",
  charset: "utf8mb4",
});

const app = express();

// CORS, so the frontend also works when opened from another origin (e.g. VS Code Live Server)
app.use(function (req, res, next) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

// Frontend (public/index.html) is served at http://localhost:8080/
app.use(express.static(path.join(__dirname, "public")));

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Trimmed text, or null when the field is missing or empty
function cleanText(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text === "" ? null : text;
}

// Whole number, or null when the field is missing or empty; NaN when it is not a whole number
function cleanInteger(value) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isInteger(number) ? number : NaN;
}

function validateBook(body) {
  const book = {
    title: cleanText(body.title),
    author: cleanText(body.author),
    isbn: cleanText(body.isbn),
    publishedYear: cleanInteger(body.publishedYear),
    genre: cleanText(body.genre),
    availableCopies: cleanInteger(body.availableCopies),
  };
  const errors = [];
  const currentYear = new Date().getFullYear();

  if (!book.title) errors.push("Title is required.");
  else if (book.title.length > 255) errors.push("Title can have at most 255 characters.");

  if (!book.author) errors.push("Author is required.");
  else if (book.author.length > 255) errors.push("Author can have at most 255 characters.");

  if (book.isbn !== null && !/^[0-9Xx-]{10,17}$/.test(book.isbn)) {
    errors.push("ISBN must be 10 to 17 characters: digits, hyphens and X.");
  }

  if (Number.isNaN(book.publishedYear) ||
      (book.publishedYear !== null && (book.publishedYear < -3000 || book.publishedYear > currentYear))) {
    errors.push(`Published year must be a whole number no later than ${currentYear}.`);
  }

  if (book.genre !== null && book.genre.length > 100) {
    errors.push("Genre can have at most 100 characters.");
  }

  if (book.availableCopies === null) book.availableCopies = 0;
  if (Number.isNaN(book.availableCopies) || book.availableCopies < 0 || book.availableCopies > 10000) {
    errors.push("Available copies must be a whole number from 0 to 10000.");
  }

  return { book, errors };
}

// GET /api/books – all books
app.get("/api/books", async function (req, res) {
  try {
    const [rows] = await pool.execute(`SELECT ${BOOK_COLUMNS} FROM books ORDER BY id`);
    res.json({ books: rows });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Could not read from the database. Check that MySQL is running." });
  }
});

// POST /api/books – add a book
app.post("/api/books", async function (req, res) {
  const { book, errors } = validateBook(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(" "), errors });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO books (title, author, isbn, published_year, genre, available_copies)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [book.title, book.author, book.isbn, book.publishedYear, book.genre, book.availableCopies]
    );
    const [rows] = await pool.execute(`SELECT ${BOOK_COLUMNS} FROM books WHERE id = ?`, [result.insertId]);
    console.log(`POST /api/books -> created book ${result.insertId}`);
    res.status(201).json({ book: rows[0] });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: `A book with ISBN ${book.isbn} already exists.` });
    }
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Could not save to the database. Check that MySQL is running." });
  }
});

// GET /api/books/:bookId – one book
app.get("/api/books/:bookId", async function (req, res) {
  const bookId = parseId(req.params.bookId);
  if (bookId === null) {
    return res.status(400).json({ error: "Book ID must be a positive whole number." });
  }

  try {
    const [rows] = await pool.execute(`SELECT ${BOOK_COLUMNS} FROM books WHERE id = ?`, [bookId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: `No book found with ID ${bookId}.` });
    }
    res.json({ book: rows[0] });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Could not read from the database. Check that MySQL is running." });
  }
});

app.get("/api/users/:userId", async function (req, res) {
  const userId = parseId(req.params.userId);
  if (userId === null) {
    return res.status(400).json({ error: "User ID must be a positive whole number." });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT id,
              first_name AS firstName,
              last_name  AS lastName,
              email,
              role,
              created_at AS createdAt
         FROM users
        WHERE id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: `No user found with ID ${userId}.` });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Could not read from the database. Check that MySQL is running." });
  }
});

app.use(function (req, res) {
  res.status(404).json({ error: "Endpoint not found." });
});

// Malformed JSON in a request body, and any other unexpected error
app.use(function (err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  console.error("Unexpected error:", err.message);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(PORT, function () {
  console.log(`KnjigOs running on http://localhost:${PORT}`);
  console.log(`API:  http://localhost:${PORT}/api/books`);
  console.log(`      http://localhost:${PORT}/api/books/1`);
  console.log(`      http://localhost:${PORT}/api/users/1`);

  pool.getConnection()
    .then(function (conn) {
      console.log("Connected to MySQL database.");
      conn.release();
    })
    .catch(function (err) {
      console.error("Could not connect to MySQL:", err.message);
      console.error("Start MySQL in the XAMPP Control Panel and run database.sql first.");
    });
});
