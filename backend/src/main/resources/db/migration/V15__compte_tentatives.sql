-- Lot 1 : « Compte bloqué après 3 tentatives » (écran de connexion).
-- Compte les mauvais mots de passe d'affilée ; remis à 0 après une connexion réussie
-- ou quand l'administrateur réactive le compte.
ALTER TABLE compte
    ADD COLUMN IF NOT EXISTS tentatives_echouees INTEGER NOT NULL DEFAULT 0;
