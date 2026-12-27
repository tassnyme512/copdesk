-- V10 : archivage des personnes (actif) et champs de la fiche (lot 4).
-- Aucune donnée supprimée. Les personnes existantes restent actives.
ALTER TABLE personne
    ADD COLUMN IF NOT EXISTS actif BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS date_naissance DATE,
    ADD COLUMN IF NOT EXISTS nationalite VARCHAR(30),
    ADD COLUMN IF NOT EXISTS email VARCHAR(255),
    ADD COLUMN IF NOT EXISTS observations VARCHAR(500);