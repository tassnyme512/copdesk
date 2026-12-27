-- Un officier nommé chef garde ses anciennes affaires et procédures :
-- elles pointent désormais sur l'employé, quel que soit son type.
ALTER TABLE affaire_officier
    DROP CONSTRAINT affaire_officier_officier_id_fkey,
    ADD CONSTRAINT affaire_officier_officier_id_fkey
        FOREIGN KEY (officier_id) REFERENCES employes (id);

ALTER TABLE procedure_affaire
    DROP CONSTRAINT procedure_affaire_officier_id_fkey,
    ADD CONSTRAINT procedure_affaire_officier_id_fkey
        FOREIGN KEY (officier_id) REFERENCES employes (id);
