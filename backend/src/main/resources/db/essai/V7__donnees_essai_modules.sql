INSERT INTO commissariat (nom, adresse, telephone)
VALUES
    ('Commissariat de Tunis', 'Adresse d''essai 1, Tunis', '00 000 001'),
    ('Commissariat de Sfax', 'Adresse d''essai 2, Sfax', '00 000 002')
ON CONFLICT (nom) DO NOTHING;

INSERT INTO departement (nom, description, commissariat_id)
SELECT departement.nom, departement.description, commissariat.id
FROM (
    VALUES
        ('Police judiciaire', 'Enquêtes sur les crimes et délits', 'Commissariat de Tunis'),
        ('Sécurité publique', 'Plaintes et maintien de l''ordre', 'Commissariat de Tunis')
) AS departement(nom, description, commissariat_nom)
JOIN commissariat ON commissariat.nom = departement.commissariat_nom
WHERE NOT EXISTS (
    SELECT 1
    FROM departement existant
    WHERE existant.nom = departement.nom
      AND existant.commissariat_id = commissariat.id
);

INSERT INTO employes (
    matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id
)
VALUES
    ('ADM-001', 'Mansouri', 'Leila', 'leila.mansouri@example.com', '00 000 011',
        'Administrateur', '2018-03-01', NULL),
    ('CC-001', 'Trabelsi', 'Samia', 'samia.trabelsi@example.com', '00 000 012',
        'Commissaire', '2008-09-15', NULL)
ON CONFLICT (matricule) DO NOTHING;

INSERT INTO administrateurs (id, niveau_acces)
SELECT id, 'COMPLET'
FROM employes
WHERE matricule = 'ADM-001'
  AND NOT EXISTS (SELECT 1 FROM administrateurs WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_commissariat WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_departement WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM officiers WHERE id = employes.id);

INSERT INTO chefs_commissariat (id, date_nomination)
SELECT id, '2022-01-10'
FROM employes
WHERE matricule = 'CC-001'
  AND NOT EXISTS (SELECT 1 FROM administrateurs WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_commissariat WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_departement WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM officiers WHERE id = employes.id);

INSERT INTO employes (
    matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id
)
SELECT 'CD-001', 'Gharbi', 'Nabil', 'nabil.gharbi@example.com', '00 000 013',
       'Commandant', '2012-06-01', id
FROM departement
WHERE nom = 'Police judiciaire'
  AND commissariat_id = (
      SELECT id FROM commissariat WHERE nom = 'Commissariat de Tunis'
  )
  AND NOT EXISTS (SELECT 1 FROM employes WHERE matricule = 'CD-001')
ON CONFLICT (matricule) DO NOTHING;

INSERT INTO chefs_departement (id, fonction, date_nomination)
SELECT employes.id, 'Chef de la police judiciaire', '2023-05-02'
FROM employes
WHERE matricule = 'CD-001'
  AND NOT EXISTS (SELECT 1 FROM administrateurs WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_commissariat WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_departement WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM officiers WHERE id = employes.id);

INSERT INTO employes (
    matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id
)
SELECT 'OFF-001', 'Jaziri', 'Karim', 'karim.jaziri@example.com', '00 000 014',
       'Lieutenant', '2019-02-18', id
FROM departement
WHERE nom = 'Police judiciaire'
  AND commissariat_id = (
      SELECT id FROM commissariat WHERE nom = 'Commissariat de Tunis'
  )
  AND NOT EXISTS (SELECT 1 FROM employes WHERE matricule = 'OFF-001')
ON CONFLICT (matricule) DO NOTHING;

INSERT INTO officiers (id, specialite)
SELECT employes.id, 'Vols et cambriolages'
FROM employes
WHERE matricule = 'OFF-001'
  AND NOT EXISTS (SELECT 1 FROM administrateurs WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_commissariat WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_departement WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM officiers WHERE id = employes.id);

UPDATE departement
SET chef_departement_id = (
    SELECT chefs_departement.id FROM chefs_departement
    JOIN employes ON employes.id = chefs_departement.id
    WHERE employes.matricule = 'CD-001'
      AND employes.departement_id = departement.id
)
WHERE nom = 'Police judiciaire'
  AND commissariat_id = (
      SELECT id FROM commissariat WHERE nom = 'Commissariat de Tunis'
  )
  AND chef_departement_id IS NULL;

UPDATE commissariat
SET chef_id = (
    SELECT chefs_commissariat.id FROM chefs_commissariat
    JOIN employes ON employes.id = chefs_commissariat.id
    WHERE employes.matricule = 'CC-001'
)
WHERE nom = 'Commissariat de Tunis'
  AND chef_id IS NULL;

INSERT INTO affaire (
    reference, description, date_creation, statut, commissariat_id, createur_id, departement_id
)
SELECT affaire.reference, affaire.description, affaire.date_creation, affaire.statut,
       commissariat.id, createur.id, departement.id
FROM (
    VALUES
        ('PV-2026-001', 'Vol d''un téléphone dans un café', DATE '2026-12-02', 'OUVERTE'),
        ('PV-2026-002', 'Cambriolage d''un appartement', DATE '2026-11-20', 'EN_ENQUETE'),
        ('PV-2026-003', 'Dégradation d''un véhicule', DATE '2026-10-05', 'CLOTUREE')
) AS affaire(reference, description, date_creation, statut)
JOIN commissariat ON commissariat.nom = 'Commissariat de Tunis'
JOIN employes createur ON createur.matricule = 'CD-001'
JOIN departement ON departement.nom = 'Police judiciaire'
    AND departement.commissariat_id = commissariat.id
WHERE NOT EXISTS (
    SELECT 1 FROM affaire existante WHERE existante.reference = affaire.reference
);

INSERT INTO affaire_officier (affaire_id, officier_id)
SELECT affaire.id, officier.id
FROM affaire
JOIN employes officier ON officier.matricule = 'OFF-001'
WHERE affaire.reference IN ('PV-2026-002', 'PV-2026-003')
ON CONFLICT DO NOTHING;
