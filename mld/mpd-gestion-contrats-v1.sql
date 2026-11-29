-- MPD MySQL issu uniquement du MCD v1 (version avec ENTREPRISE).
-- Cible : MySQL 8.0.16 ou plus recent.
-- Les choix de tailles, NULL/NOT NULL et les contraintes CHECK sont
-- des choix physiques proposes a partir du MCD v1.

CREATE DATABASE IF NOT EXISTS gestion_contrats_v1
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_contrats_v1;

-- 1. Tables de reference
CREATE TABLE IF NOT EXISTS ENTREPRISE (
  id_entreprise INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom_entreprise VARCHAR(150) NOT NULL,
  email_contact VARCHAR(254) NOT NULL,
  PRIMARY KEY (id_entreprise)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ROLE (
  id_role INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom_role VARCHAR(50) NOT NULL,
  description VARCHAR(255) NULL,
  PRIMARY KEY (id_role),
  CONSTRAINT uq_role_nom UNIQUE (nom_role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS TYPE_CONTRAT (
  id_type INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom_type VARCHAR(100) NOT NULL,
  description TEXT NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id_type),
  CONSTRAINT uq_type_contrat_nom UNIQUE (nom_type),
  CONSTRAINT chk_type_contrat_actif CHECK (actif IN (0, 1))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS PLAN (
  id_plan INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom_plan VARCHAR(100) NOT NULL,
  limite_contrats INT UNSIGNED NOT NULL,
  limite_stockage BIGINT UNSIGNED NOT NULL COMMENT 'Limite en octets',
  prix DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (id_plan),
  CONSTRAINT uq_plan_nom UNIQUE (nom_plan),
  CONSTRAINT chk_plan_prix CHECK (prix >= 0)
) ENGINE=InnoDB;

-- 2. UTILISATEUR appartient a une entreprise et a un role (MCD v1).
CREATE TABLE IF NOT EXISTS UTILISATEUR (
  id_utilisateur INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  mot_de_passe_hash VARCHAR(255) NOT NULL COMMENT 'Hash uniquement, jamais le mot de passe en clair',
  langue CHAR(2) NOT NULL DEFAULT 'fr',
  actif TINYINT(1) NOT NULL DEFAULT 1,
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_role INT UNSIGNED NOT NULL,
  id_entreprise INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_utilisateur),
  CONSTRAINT uq_utilisateur_email UNIQUE (email),
  CONSTRAINT chk_utilisateur_actif CHECK (actif IN (0, 1)),
  CONSTRAINT chk_utilisateur_langue CHECK (langue IN ('fr', 'ar')),
  CONSTRAINT fk_utilisateur_role FOREIGN KEY (id_role)
    REFERENCES ROLE (id_role) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_utilisateur_entreprise FOREIGN KEY (id_entreprise)
    REFERENCES ENTREPRISE (id_entreprise) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_utilisateur_role (id_role),
  INDEX idx_utilisateur_entreprise (id_entreprise)
) ENGINE=InnoDB;

-- 3. CONTRAT est cree par un utilisateur, d'un type, et appartient a une entreprise.
CREATE TABLE IF NOT EXISTS CONTRAT (
  id_contrat INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference VARCHAR(50) NOT NULL,
  titre VARCHAR(200) NOT NULL,
  description TEXT NULL,
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  montant DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  statut ENUM('BROUILLON', 'EN_ATTENTE', 'ACCEPTE', 'REFUSE', 'ACTIF', 'EXPIRE', 'ARCHIVE') NOT NULL DEFAULT 'BROUILLON',
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_utilisateur INT UNSIGNED NOT NULL,
  id_type INT UNSIGNED NOT NULL,
  id_entreprise INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_contrat),
  CONSTRAINT uq_contrat_reference UNIQUE (reference),
  CONSTRAINT chk_contrat_dates CHECK (date_fin > date_debut),
  CONSTRAINT chk_contrat_montant CHECK (montant >= 0),
  CONSTRAINT fk_contrat_createur FOREIGN KEY (id_utilisateur)
    REFERENCES UTILISATEUR (id_utilisateur) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_contrat_type FOREIGN KEY (id_type)
    REFERENCES TYPE_CONTRAT (id_type) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_contrat_entreprise FOREIGN KEY (id_entreprise)
    REFERENCES ENTREPRISE (id_entreprise) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_contrat_createur (id_utilisateur),
  INDEX idx_contrat_type (id_type),
  INDEX idx_contrat_entreprise (id_entreprise),
  INDEX idx_contrat_statut_fin (statut, date_fin)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS PARTIE (
  id_partie INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom VARCHAR(200) NOT NULL,
  type_partie VARCHAR(50) NOT NULL,
  email VARCHAR(254) NOT NULL,
  telephone VARCHAR(30) NOT NULL,
  adresse VARCHAR(500) NOT NULL,
  PRIMARY KEY (id_partie),
  INDEX idx_partie_nom (nom)
) ENGINE=InnoDB;

-- CONCERNE est une relation plusieurs-a-plusieurs avec son propre attribut.
CREATE TABLE IF NOT EXISTS CONTRAT_PARTIE (
  id_contrat INT UNSIGNED NOT NULL,
  id_partie INT UNSIGNED NOT NULL,
  role_dans_contrat VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_contrat, id_partie),
  CONSTRAINT fk_contrat_partie_contrat FOREIGN KEY (id_contrat)
    REFERENCES CONTRAT (id_contrat) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_contrat_partie_partie FOREIGN KEY (id_partie)
    REFERENCES PARTIE (id_partie) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_contrat_partie_partie (id_partie)
) ENGINE=InnoDB;

-- 4. Documents, decisions et notifications
CREATE TABLE IF NOT EXISTS DOCUMENT (
  id_document INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom_fichier VARCHAR(255) NOT NULL,
  type_mime VARCHAR(127) NOT NULL,
  taille_octets BIGINT UNSIGNED NOT NULL,
  chemin_stockage VARCHAR(1000) NOT NULL,
  date_ajout DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_contrat INT UNSIGNED NOT NULL,
  id_utilisateur INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_document),
  CONSTRAINT chk_document_taille CHECK (taille_octets > 0),
  CONSTRAINT fk_document_contrat FOREIGN KEY (id_contrat)
    REFERENCES CONTRAT (id_contrat) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_document_utilisateur FOREIGN KEY (id_utilisateur)
    REFERENCES UTILISATEUR (id_utilisateur) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_document_contrat (id_contrat),
  INDEX idx_document_utilisateur (id_utilisateur)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS APPROBATION (
  id_approbation INT UNSIGNED NOT NULL AUTO_INCREMENT,
  decision ENUM('APPROUVEE', 'REFUSEE') NOT NULL,
  commentaire TEXT NULL,
  date_decision DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_contrat INT UNSIGNED NOT NULL,
  id_utilisateur INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_approbation),
  CONSTRAINT fk_approbation_contrat FOREIGN KEY (id_contrat)
    REFERENCES CONTRAT (id_contrat) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_approbation_utilisateur FOREIGN KEY (id_utilisateur)
    REFERENCES UTILISATEUR (id_utilisateur) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_approbation_contrat (id_contrat),
  INDEX idx_approbation_utilisateur (id_utilisateur)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS NOTIFICATION (
  id_notification INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type_notification VARCHAR(60) NOT NULL,
  contenu TEXT NOT NULL,
  est_lue TINYINT(1) NOT NULL DEFAULT 0,
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_utilisateur INT UNSIGNED NOT NULL,
  id_contrat INT UNSIGNED NULL,
  PRIMARY KEY (id_notification),
  CONSTRAINT chk_notification_lue CHECK (est_lue IN (0, 1)),
  CONSTRAINT fk_notification_utilisateur FOREIGN KEY (id_utilisateur)
    REFERENCES UTILISATEUR (id_utilisateur) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_notification_contrat FOREIGN KEY (id_contrat)
    REFERENCES CONTRAT (id_contrat) ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_notification_destinataire (id_utilisateur, est_lue, date_creation),
  INDEX idx_notification_contrat (id_contrat)
) ENGINE=InnoDB;

-- 5. Journal d'audit, forfaits et abonnements
CREATE TABLE IF NOT EXISTS ACTION_AUDIT (
  id_action BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  action VARCHAR(100) NOT NULL,
  type_entite VARCHAR(60) NOT NULL,
  id_entite INT UNSIGNED NOT NULL COMMENT 'Identifiant polymorphe; la cible peut etre de plusieurs tables',
  details JSON NULL,
  date_action DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_utilisateur INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_action),
  CONSTRAINT fk_audit_utilisateur FOREIGN KEY (id_utilisateur)
    REFERENCES UTILISATEUR (id_utilisateur) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_audit_entite (type_entite, id_entite),
  INDEX idx_audit_utilisateur_date (id_utilisateur, date_action)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ABONNEMENT (
  id_abonnement INT UNSIGNED NOT NULL AUTO_INCREMENT,
  statut ENUM('ACTIF', 'SUSPENDU', 'TERMINE') NOT NULL DEFAULT 'ACTIF',
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  id_plan INT UNSIGNED NOT NULL,
  id_entreprise INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_abonnement),
  CONSTRAINT chk_abonnement_dates CHECK (date_fin > date_debut),
  CONSTRAINT fk_abonnement_plan FOREIGN KEY (id_plan)
    REFERENCES PLAN (id_plan) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_abonnement_entreprise FOREIGN KEY (id_entreprise)
    REFERENCES ENTREPRISE (id_entreprise) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_abonnement_entreprise (id_entreprise),
  INDEX idx_abonnement_plan (id_plan),
  INDEX idx_abonnement_statut_fin (statut, date_fin)
) ENGINE=InnoDB;

-- Regles a appliquer aussi dans l'application :
-- * l'utilisateur qui cree un contrat et le contrat doivent appartenir
--   a la meme entreprise;
-- * seuls les roles autorises peuvent approuver/refuser;
-- * les PDFs sont stockes dans le stockage applicatif; la base conserve
--   seulement le chemin, le type MIME et la taille;
-- * les relations vers ENTREPRISE correspondent au MCD v1.
