-- Script d'initialisation de la base de données
-- Créer la base de données si elle n'existe pas
CREATE DATABASE IF NOT EXISTS reservation_salles CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE reservation_salles;

-- Table Users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nom VARCHAR(100),
  prenom VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB;

-- Table Reservations
CREATE TABLE IF NOT EXISTS reservations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  object VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_date (date),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB;

-- Données de test (optionnel)
-- INSERT INTO users (email, password, nom, prenom) VALUES 
-- ('test@example.com', '$2b$10$...', 'Doe', 'John');
