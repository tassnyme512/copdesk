ALTER TABLE departements
    ADD COLUMN chef_departement_id BIGINT;

ALTER TABLE departements
    ADD COLUMN chef_fonction VARCHAR(255);

ALTER TABLE departements
    ADD COLUMN date_nomination DATE;

ALTER TABLE departements
    ADD CONSTRAINT fk_departements_chef
    FOREIGN KEY (chef_departement_id) REFERENCES employes(id);

ALTER TABLE departements
    ADD CONSTRAINT uq_departements_chef
    UNIQUE (chef_departement_id);
