CREATE DATABASE IF NOT EXISTS knjigos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE knjigos;

CREATE TABLE IF NOT EXISTS books (
  id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  title            VARCHAR(255)  NOT NULL,
  author           VARCHAR(255)  NOT NULL,
  isbn             VARCHAR(17)   NULL UNIQUE,
  published_year   SMALLINT      NULL,
  genre            VARCHAR(100)  NULL,
  available_copies INT UNSIGNED  NOT NULL DEFAULT 0,
  created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE = InnoDB;

INSERT IGNORE INTO books (title, author, isbn, published_year, genre, available_copies)
VALUES ('Na Drini ćuprija', 'Ivo Andrić', '978-953-0-00001-0', 1945, 'Roman', 3);


CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED           NOT NULL AUTO_INCREMENT,
  first_name    VARCHAR(100)           NOT NULL,
  last_name     VARCHAR(100)           NOT NULL,
  email         VARCHAR(255)           NOT NULL UNIQUE,
  password_hash VARCHAR(255)           NOT NULL,
  role          ENUM('ADMIN', 'USER')  NOT NULL DEFAULT 'USER',
  created_at    TIMESTAMP              NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE = InnoDB;

INSERT IGNORE INTO users (first_name, last_name, email, password_hash, role)
VALUES ('Admin', 'KnjigOs', 'admin@example.com',
        '$2b$10$I7wJxDhpqxmFrz42RcGRi.EgWbxTmbxsY985wzi.C9qccqrY.LpoO', 'ADMIN');
