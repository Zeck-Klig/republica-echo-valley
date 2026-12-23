-- Republica de Echo Valley - banco de dados MySQL
-- Baixe este arquivo, crie um banco MySQL seu e importe este SQL nele.
-- Nao use o banco de dados de outra pessoa. Cada instalacao tem o seu banco.

CREATE DATABASE IF NOT EXISTS echo_valley
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE echo_valley;

CREATE TABLE IF NOT EXISTS ev_store (
  chave VARCHAR(190) NOT NULL PRIMARY KEY,
  valor MEDIUMTEXT NULL,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
