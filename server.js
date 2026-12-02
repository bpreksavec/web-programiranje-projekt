const express = require("express");
const mysql = require("mysql2/promise");

const PORT = 8080;

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "knjigos",
  charset: "utf8mb4",
});

const app = express();

app.use(function (req, res, next) {
  res.set("Access-Control-Allow-Origin", "*");
  next();
});

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

app.get("/api/books/:bookId", async function (req, res) {
  const bookId = parseId(req.params.bookId);
  if (bookId === null) {
    return res.status(400).json({ error: "Book ID must be a positive whole number." });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT id,
              title,
              author,
              isbn,
              published_year   AS publishedYear,
              genre,
              available_copies AS availableCopies,
              created_at       AS createdAt
         FROM books
        WHERE id = ?`,
      [bookId]
    );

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

app.listen(PORT, function () {
  console.log(`KnjigOs API running on http://localhost:${PORT}`);
  console.log(`Try: http://localhost:${PORT}/api/books/1`);
  console.log(`     http://localhost:${PORT}/api/users/1`);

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
