-- Schéma complet de CopDesk pour MySQL 8.4.
-- Il regroupe les 14 migrations écrites pendant le projet (PostgreSQL) en un seul fichier, au passage à MySQL.
-- Les changements suivants de la base s'ajoutent dans de nouveaux fichiers : V3__…, V4__… (V2 = données d'essai).

CREATE TABLE commissariat (
    id        BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nom       VARCHAR(150) NOT NULL,
    adresse   VARCHAR(255),
    telephone VARCHAR(30),
    chef_id   BIGINT,
    CONSTRAINT uq_commissariat_nom UNIQUE (nom),
    CONSTRAINT uq_commissariat_chef UNIQUE (chef_id)
);

CREATE TABLE departement (
    id                  BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nom                 VARCHAR(255) NOT NULL,
    description         VARCHAR(255),
    commissariat_id     BIGINT       NOT NULL,
    chef_departement_id BIGINT,
    CONSTRAINT uq_departement_chef UNIQUE (chef_departement_id),
    CONSTRAINT fk_departement_commissariat FOREIGN KEY (commissariat_id)
        REFERENCES commissariat (id) ON DELETE CASCADE
);

-- Héritage JOINED : une table pour Employe, une par sous-classe (même id)
CREATE TABLE employes (
    id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    matricule      VARCHAR(255) NOT NULL,
    nom            VARCHAR(255) NOT NULL,
    prenom         VARCHAR(255) NOT NULL,
    email          VARCHAR(255),
    telephone      VARCHAR(255),
    grade          VARCHAR(255) NOT NULL,
    date_embauche  DATE,
    departement_id BIGINT,
    CONSTRAINT uq_employes_matricule UNIQUE (matricule),
    CONSTRAINT fk_employes_departement FOREIGN KEY (departement_id) REFERENCES departement (id)
);

CREATE TABLE administrateurs (
    id           BIGINT NOT NULL PRIMARY KEY,
    niveau_acces VARCHAR(255),
    CONSTRAINT fk_administrateurs_employes FOREIGN KEY (id) REFERENCES employes (id)
);

CREATE TABLE officiers (
    id         BIGINT NOT NULL PRIMARY KEY,
    specialite VARCHAR(255),
    CONSTRAINT fk_officiers_employes FOREIGN KEY (id) REFERENCES employes (id)
);

CREATE TABLE chefs_commissariat (
    id              BIGINT NOT NULL PRIMARY KEY,
    date_nomination DATE,
    CONSTRAINT fk_chefs_commissariat_employes FOREIGN KEY (id) REFERENCES employes (id)
);

CREATE TABLE chefs_departement (
    id              BIGINT NOT NULL PRIMARY KEY,
    fonction        VARCHAR(255),
    date_nomination DATE,
    CONSTRAINT fk_chefs_departement_employes FOREIGN KEY (id) REFERENCES employes (id)
);

ALTER TABLE departement
    ADD CONSTRAINT fk_departement_chef FOREIGN KEY (chef_departement_id) REFERENCES chefs_departement (id);

ALTER TABLE commissariat
    ADD CONSTRAINT fk_commissariat_chef FOREIGN KEY (chef_id)
        REFERENCES chefs_commissariat (id) ON DELETE SET NULL;

CREATE TABLE compte (
    id                  BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    login               VARCHAR(50)  NOT NULL,
    mot_de_passe_hash   VARCHAR(100) NOT NULL,
    role                ENUM ('ADMINISTRATEUR', 'CHEF_COMMISSARIAT', 'CHEF_DEPARTEMENT', 'OFFICIER') NOT NULL,
    actif               BOOLEAN      NOT NULL DEFAULT TRUE,
    langue              VARCHAR(2)   NOT NULL DEFAULT 'fr',
    tentatives_echouees INT          NOT NULL DEFAULT 0,
    employe_id          BIGINT       NOT NULL,
    CONSTRAINT uq_compte_login UNIQUE (login),
    CONSTRAINT uq_compte_employe UNIQUE (employe_id),
    CONSTRAINT ck_compte_langue CHECK (langue IN ('fr', 'ar')),
    CONSTRAINT fk_compte_employe FOREIGN KEY (employe_id) REFERENCES employes (id)
);

CREATE TABLE audit_log (
    id          BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
    action      VARCHAR(100)  NOT NULL,
    date_action DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    details     VARCHAR(1000),
    ip          VARCHAR(45),
    employe_id  BIGINT,
    CONSTRAINT fk_audit_log_employe FOREIGN KEY (employe_id) REFERENCES employes (id)
);

CREATE INDEX idx_audit_log_date ON audit_log (date_action DESC);

CREATE TABLE affaire (
    id              BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
    reference       VARCHAR(30)   NOT NULL,
    description     VARCHAR(2000) NOT NULL,
    date_creation   DATE          NOT NULL DEFAULT (CURRENT_DATE),
    statut          ENUM ('OUVERTE', 'EN_ENQUETE', 'CLOTUREE', 'ARCHIVEE') NOT NULL DEFAULT 'OUVERTE',
    commissariat_id BIGINT        NOT NULL,
    createur_id     BIGINT        NOT NULL,
    departement_id  BIGINT,
    CONSTRAINT uq_affaire_reference UNIQUE (reference),
    CONSTRAINT fk_affaire_commissariat FOREIGN KEY (commissariat_id) REFERENCES commissariat (id),
    CONSTRAINT fk_affaire_createur FOREIGN KEY (createur_id) REFERENCES employes (id),
    CONSTRAINT fk_affaire_departement FOREIGN KEY (departement_id) REFERENCES departement (id)
);

-- Officiers chargés d'une affaire (@ManyToMany). Pointe sur employes : un officier nommé chef garde son historique.
CREATE TABLE affaire_officier (
    affaire_id  BIGINT NOT NULL,
    officier_id BIGINT NOT NULL,
    PRIMARY KEY (affaire_id, officier_id),
    CONSTRAINT fk_affaire_officier_affaire FOREIGN KEY (affaire_id) REFERENCES affaire (id) ON DELETE CASCADE,
    CONSTRAINT fk_affaire_officier_employe FOREIGN KEY (officier_id) REFERENCES employes (id)
);

CREATE TABLE personne (
    id             BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nom            VARCHAR(100)  NOT NULL,
    prenom         VARCHAR(100)  NOT NULL,
    cin            VARCHAR(20),
    telephone      VARCHAR(30),
    adresse        VARCHAR(255),
    type_identite  VARCHAR(10)   NOT NULL DEFAULT 'PHYSIQUE',
    date_naissance DATE,
    nationalite    VARCHAR(30),
    email          VARCHAR(150),
    observations   VARCHAR(1000),
    actif          BOOLEAN       NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_personne_cin UNIQUE (cin)
);

-- Lien affaire–personne qui porte des données (rôle, date, remarque) : une entité, pas un @ManyToMany
CREATE TABLE implication (
    id               BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
    affaire_id       BIGINT      NOT NULL,
    personne_id      BIGINT      NOT NULL,
    role             VARCHAR(20) NOT NULL,
    date_implication DATE        NOT NULL DEFAULT (CURRENT_DATE),
    remarque         VARCHAR(500),
    CONSTRAINT uq_implication UNIQUE (affaire_id, personne_id),
    CONSTRAINT ck_implication_role CHECK (role IN ('SUSPECT', 'CRIMINEL', 'TEMOIN', 'PLAIGNANT', 'VICTIME', 'AVOCAT')),
    CONSTRAINT fk_implication_affaire FOREIGN KEY (affaire_id) REFERENCES affaire (id) ON DELETE CASCADE,
    CONSTRAINT fk_implication_personne FOREIGN KEY (personne_id) REFERENCES personne (id)
);

CREATE TABLE procedure_affaire (
    id             BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
    type           ENUM ('PLAINTE', 'ARRESTATION', 'ENQUETE') NOT NULL,
    description    VARCHAR(4000) NOT NULL,
    date_procedure DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    affaire_id     BIGINT        NOT NULL,
    officier_id    BIGINT        NOT NULL,
    personne_id    BIGINT,
    CONSTRAINT fk_procedure_affaire FOREIGN KEY (affaire_id) REFERENCES affaire (id) ON DELETE CASCADE,
    CONSTRAINT fk_procedure_officier FOREIGN KEY (officier_id) REFERENCES employes (id),
    CONSTRAINT fk_procedure_personne FOREIGN KEY (personne_id) REFERENCES personne (id)
);

CREATE INDEX idx_procedure_affaire ON procedure_affaire (affaire_id, date_procedure);

CREATE TABLE demande_cooperation (
    id                           BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
    date_demande                 DATE          NOT NULL DEFAULT (CURRENT_DATE),
    date_reponse                 DATE,
    motif                        VARCHAR(1000) NOT NULL,
    motif_refus                  VARCHAR(1000),
    statut                       ENUM ('EN_ATTENTE', 'ACCEPTEE', 'REFUSEE') NOT NULL DEFAULT 'EN_ATTENTE',
    commissariat_emetteur_id     BIGINT        NOT NULL,
    commissariat_destinataire_id BIGINT        NOT NULL,
    initiateur_id                BIGINT        NOT NULL,
    affaire_id                   BIGINT        NOT NULL,
    CONSTRAINT ck_demande_deux_commissariats CHECK (commissariat_emetteur_id <> commissariat_destinataire_id),
    CONSTRAINT fk_demande_emetteur FOREIGN KEY (commissariat_emetteur_id) REFERENCES commissariat (id),
    CONSTRAINT fk_demande_destinataire FOREIGN KEY (commissariat_destinataire_id) REFERENCES commissariat (id),
    CONSTRAINT fk_demande_initiateur FOREIGN KEY (initiateur_id) REFERENCES employes (id),
    CONSTRAINT fk_demande_affaire FOREIGN KEY (affaire_id) REFERENCES affaire (id)
);

-- Départements choisis par le commissariat destinataire (@ManyToMany)
CREATE TABLE demande_departement (
    demande_id     BIGINT NOT NULL,
    departement_id BIGINT NOT NULL,
    PRIMARY KEY (demande_id, departement_id),
    CONSTRAINT fk_demande_departement_demande FOREIGN KEY (demande_id) REFERENCES demande_cooperation (id) ON DELETE CASCADE,
    CONSTRAINT fk_demande_departement_departement FOREIGN KEY (departement_id) REFERENCES departement (id)
);

-- Un premier commissariat, aussi en production : l'administrateur y crée ses départements
INSERT INTO commissariat (nom) VALUES ('Commissariat principal');
