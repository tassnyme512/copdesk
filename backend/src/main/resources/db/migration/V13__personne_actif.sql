-- Lot 4 (repris de la PR #41 de Dhekra) : une personne peut être archivée (inactive) sans être supprimée.
-- Les personnes déjà enregistrées restent actives.
ALTER TABLE personne
    ADD COLUMN IF NOT EXISTS actif BOOLEAN NOT NULL DEFAULT TRUE;
