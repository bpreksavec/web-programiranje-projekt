// ============================================================
// Izrada bcrypt hasha lozinke (za ručni unos ili promjenu lozinke)
// Pokretanje:  node hash-password.js NovaLozinka
// Ispisuje hash i SQL naredbu kojom mijenjate lozinku Admina.
// ============================================================

const bcrypt = require("bcryptjs");

const password = process.argv[2];
if (!password) {
  console.error("Usage: node hash-password.js <password>");
  process.exit(1);
}
if (password.length < 8) {
  console.error("Use a password with at least 8 characters.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);

console.log("Hash:");
console.log(hash);
console.log("\nSQL za promjenu lozinke Admina (phpMyAdmin -> SQL):");
console.log(`UPDATE knjigos.users SET password_hash = '${hash}' WHERE email = 'admin@example.com';`);
