-- Gestion des contrats : MPD issu du MLD (phpMyAdmin > Importer). Base neuve, séparée de celle de Laravel.
CREATE DATABASE IF NOT EXISTS gestion_contrats_conception CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestion_contrats_conception;

CREATE TABLE role (
  id_role INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  libelle VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE utilisateur (
  id_utilisateur INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL, prenom VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE, mot_de_passe VARCHAR(255) NOT NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  id_role INT UNSIGNED NOT NULL,
  FOREIGN KEY (id_role) REFERENCES role(id_role)
) ENGINE=InnoDB;
CREATE TABLE type_contrat (
  id_type INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  libelle VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE partie (
  id_partie INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(150) NOT NULL, email VARCHAR(190), telephone VARCHAR(30), adresse VARCHAR(255)
) ENGINE=InnoDB;
CREATE TABLE client (
  id_partie INT UNSIGNED PRIMARY KEY,
  code_client VARCHAR(30) NOT NULL UNIQUE,
  FOREIGN KEY (id_partie) REFERENCES partie(id_partie) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE fournisseur (
  id_partie INT UNSIGNED PRIMARY KEY,
  code_fournisseur VARCHAR(30) NOT NULL UNIQUE,
  FOREIGN KEY (id_partie) REFERENCES partie(id_partie) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE contrat (
  id_contrat INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(50) NOT NULL UNIQUE, titre VARCHAR(200) NOT NULL, description TEXT,
  montant DECIMAL(12,2) NOT NULL DEFAULT 0, date_debut DATE NOT NULL, date_fin DATE NOT NULL,
  statut ENUM('brouillon','en_attente','approuve','rejete','actif','expire','archive') NOT NULL DEFAULT 'brouillon',
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_type INT UNSIGNED NOT NULL,
  id_createur INT UNSIGNED NOT NULL,
  id_contrat_precedent INT UNSIGNED NULL UNIQUE,
  CHECK (date_fin >= date_debut), CHECK (montant >= 0),
  FOREIGN KEY (id_type) REFERENCES type_contrat(id_type),
  FOREIGN KEY (id_createur) REFERENCES utilisateur(id_utilisateur),
  FOREIGN KEY (id_contrat_precedent) REFERENCES contrat(id_contrat)
) ENGINE=InnoDB;
CREATE TABLE conclure (
  id_contrat INT UNSIGNED NOT NULL, id_partie INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_contrat, id_partie),
  FOREIGN KEY (id_contrat) REFERENCES contrat(id_contrat) ON DELETE CASCADE,
  FOREIGN KEY (id_partie) REFERENCES partie(id_partie)
) ENGINE=InnoDB;
CREATE TABLE document (
  id_document INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom_fichier VARCHAR(255) NOT NULL, chemin VARCHAR(500) NOT NULL, taille BIGINT UNSIGNED NOT NULL,
  date_depot DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_contrat INT UNSIGNED NOT NULL, id_utilisateur INT UNSIGNED NOT NULL,
  FOREIGN KEY (id_contrat) REFERENCES contrat(id_contrat) ON DELETE CASCADE,
  FOREIGN KEY (id_utilisateur) REFERENCES utilisateur(id_utilisateur)
) ENGINE=InnoDB;
CREATE TABLE approbation (
  id_approbation INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date_soumission DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, date_decision DATETIME NULL,
  decision ENUM('en_attente','approuve','rejete') NOT NULL DEFAULT 'en_attente', commentaire TEXT,
  id_contrat INT UNSIGNED NOT NULL, id_decideur INT UNSIGNED NULL,
  FOREIGN KEY (id_contrat) REFERENCES contrat(id_contrat),
  FOREIGN KEY (id_decideur) REFERENCES utilisateur(id_utilisateur)
) ENGINE=InnoDB;
CREATE TABLE notification (
  id_notification INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(50) NOT NULL, message VARCHAR(500) NOT NULL,
  date_envoi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, lue TINYINT(1) NOT NULL DEFAULT 0,
  id_utilisateur INT UNSIGNED NOT NULL, id_contrat INT UNSIGNED NOT NULL,
  FOREIGN KEY (id_utilisateur) REFERENCES utilisateur(id_utilisateur),
  FOREIGN KEY (id_contrat) REFERENCES contrat(id_contrat) ON DELETE CASCADE
) ENGINE=InnoDB;

DELIMITER $$
-- RG8 : le créateur d'un contrat ne peut pas le valider.
CREATE TRIGGER rg8_ins BEFORE INSERT ON approbation FOR EACH ROW
BEGIN
  IF NEW.id_decideur = (SELECT id_createur FROM contrat WHERE id_contrat = NEW.id_contrat) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RG8 : le createur ne peut pas valider son contrat';
  END IF;
END$$
CREATE TRIGGER rg8_upd BEFORE UPDATE ON approbation FOR EACH ROW
BEGIN
  IF NEW.id_decideur = (SELECT id_createur FROM contrat WHERE id_contrat = NEW.id_contrat) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RG8 : le createur ne peut pas valider son contrat';
  END IF;
END$$
DELIMITER ;

INSERT INTO role (libelle) VALUES ('Administrateur'), ('Responsable'), ('Employé');
