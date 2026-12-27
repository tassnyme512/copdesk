ALTER TABLE personne
    ADD COLUMN type_identite  VARCHAR(10) NOT NULL DEFAULT 'PHYSIQUE',
    ADD COLUMN date_naissance DATE,
    ADD COLUMN nationalite    VARCHAR(30),
    ADD COLUMN email          VARCHAR(150),
    ADD COLUMN observations   VARCHAR(1000);
