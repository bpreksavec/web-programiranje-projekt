# KnjigOs – online knjižnica

Frontend (HTML, CSS, JavaScript, Bootstrap) + backend (Node.js, Express) + MySQL (XAMPP).

```
├── database.sql        baza knjigos, tablice books i users
├── server.js           REST API + posluživanje frontenda iz mape public
├── test-fetch.js       test API-ja iz JavaScripta (console.log, JSON)
├── hash-password.js    bcrypt hash za novu lozinku
└── public/
    ├── index.html      katalog: popis knjiga + obrazac za dodavanje
    ├── catalog.js      poziva GET i POST /api/books
    ├── catalog.css
    ├── Navbar.css
    └── Navbar.js
```

## Krajnje točke

| Metoda | Putanja              | Opis                                     | Odgovor            |
|--------|----------------------|------------------------------------------|--------------------|
| GET    | `/api/books`         | sve knjige (KV4)                         | 200 `{ books: [...] }` |
| POST   | `/api/books`         | dodaje knjigu (KV4)                      | 201 `{ book: {...} }`  |
| GET    | `/api/books/:bookId` | jedna knjiga (KV3)                       | 200 `{ book: {...} }`  |
| GET    | `/api/users/:userId` | jedan korisnik, bez lozinke (KV3)        | 200 `{ user: {...} }`  |

Tijelo za `POST /api/books` (obavezni su samo `title` i `author`):

```json
{ "title": "Proces", "author": "Franz Kafka", "isbn": "978-953-0-00002-7",
  "publishedYear": 1925, "genre": "Roman", "availableCopies": 2 }
```

Greške: 400 neispravni podaci, 409 ISBN već postoji, 500 baza nije dostupna.

## Pokretanje

1. XAMPP Control Panel → **Start** za MySQL (i Apache za phpMyAdmin).
2. Samo prvi put: u phpMyAdminu (http://localhost/phpmyadmin → SQL) izvršiti `database.sql`.
3. U mapi projekta:
   ```
   npm.cmd install
   npm.cmd start
   ```
   Mora se ispisati `Connected to MySQL database.`
4. Otvoriti **http://localhost:8080** – katalog čita knjige iz baze, a obrazac ih dodaje.

## Testiranje bez preglednika

```
node test-fetch.js            GET svih knjiga, knjige 1 i korisnika 1
node test-fetch.js add        POST: doda primjer knjige
node test-fetch.js books 2    GET jedne knjige
```

curl u **Command Promptu** (cmd):

```
curl http://localhost:8080/api/books
curl -X POST http://localhost:8080/api/books -H "Content-Type: application/json" -d "{\"title\":\"Proces\",\"author\":\"Franz Kafka\",\"publishedYear\":1925}"
```

U PowerShellu treba pisati `curl.exe` umjesto `curl`, a za POST je jednostavnije koristiti
`node test-fetch.js add`.
