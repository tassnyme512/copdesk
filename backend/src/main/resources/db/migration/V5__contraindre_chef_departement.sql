ALTER TABLE departements
    DROP CONSTRAINT fk_departements_chef;

ALTER TABLE departements
    ADD CONSTRAINT fk_departements_chef
    FOREIGN KEY (chef_departement_id)
    REFERENCES chefs_departement(id);
