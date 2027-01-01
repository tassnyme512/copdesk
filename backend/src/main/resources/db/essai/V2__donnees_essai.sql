-- Données de démonstration (développement et soutenance seulement, voir README.md de ce dossier).
-- Deux commissariats (Tunis, Sfax), un compte par rôle, trois affaires et deux demandes de coopération.
-- Mot de passe des comptes : Copdesk2026 (la base ne garde que le hachage BCrypt).

-- Commissariats et départements
INSERT INTO commissariat (nom, adresse, telephone) VALUES
    ('Commissariat de Tunis', 'Adresse d''essai 1, Tunis', '00 000 001'),
    ('Commissariat de Sfax', 'Adresse d''essai 2, Sfax', '00 000 002');

INSERT INTO departement (nom, description, commissariat_id)
SELECT d.nom, d.description, c.id
FROM (SELECT 'Police judiciaire' AS nom, 'Enquêtes sur les crimes et délits' AS description
      UNION ALL
      SELECT 'Sécurité publique', 'Plaintes et maintien de l''ordre') d
JOIN commissariat c ON c.nom = 'Commissariat de Tunis';

-- Employés
INSERT INTO employes (matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id) VALUES
    ('ADM-001', 'Mansouri', 'Leila', 'leila.mansouri@example.com', '00 000 011', 'Administrateur', '2018-03-01', NULL),
    ('CC-001', 'Trabelsi', 'Samia', 'samia.trabelsi@example.com', '00 000 012', 'Commissaire', '2008-09-15', NULL),
    ('CC-002', 'Ben Salah', 'Hichem', 'hichem.bensalah@example.com', '00 000 022', 'Commissaire', '2009-04-20', NULL);

INSERT INTO employes (matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id)
SELECT e.matricule, e.nom, e.prenom, e.email, e.telephone, e.grade, e.date_embauche, d.id
FROM (SELECT 'CD-001' AS matricule, 'Gharbi' AS nom, 'Nabil' AS prenom, 'nabil.gharbi@example.com' AS email,
             '00 000 013' AS telephone, 'Commandant' AS grade, DATE '2012-06-01' AS date_embauche
      UNION ALL
      SELECT 'OFF-001', 'Jaziri', 'Karim', 'karim.jaziri@example.com', '00 000 014', 'Lieutenant', DATE '2019-02-18') e
JOIN departement d ON d.nom = 'Police judiciaire'
JOIN commissariat c ON c.id = d.commissariat_id AND c.nom = 'Commissariat de Tunis';

-- Sous-classes (héritage JOINED)
INSERT INTO administrateurs (id, niveau_acces) SELECT id, 'COMPLET' FROM employes WHERE matricule = 'ADM-001';
INSERT INTO chefs_commissariat (id, date_nomination) SELECT id, '2022-01-10' FROM employes WHERE matricule = 'CC-001';
INSERT INTO chefs_commissariat (id, date_nomination) SELECT id, '2021-09-01' FROM employes WHERE matricule = 'CC-002';
INSERT INTO chefs_departement (id, fonction, date_nomination)
SELECT id, 'Chef de la police judiciaire', '2023-05-02' FROM employes WHERE matricule = 'CD-001';
INSERT INTO officiers (id, specialite) SELECT id, 'Vols et cambriolages' FROM employes WHERE matricule = 'OFF-001';

-- Chefs des départements et des commissariats
UPDATE departement d
JOIN employes e ON e.matricule = 'CD-001'
SET d.chef_departement_id = e.id
WHERE d.id = e.departement_id;

UPDATE commissariat c
JOIN employes e ON e.matricule = 'CC-001'
SET c.chef_id = e.id
WHERE c.nom = 'Commissariat de Tunis';

UPDATE commissariat c
JOIN employes e ON e.matricule = 'CC-002'
SET c.chef_id = e.id
WHERE c.nom = 'Commissariat de Sfax';

-- Affaires
INSERT INTO affaire (reference, description, date_creation, statut, commissariat_id, createur_id, departement_id)
SELECT a.reference, a.description, a.date_creation, a.statut, c.id, e.id, d.id
FROM (SELECT 'PV-2026-001' AS reference, 'Vol d''un téléphone dans un café' AS description,
             DATE '2026-12-02' AS date_creation, 'OUVERTE' AS statut
      UNION ALL SELECT 'PV-2026-002', 'Cambriolage d''un appartement', DATE '2026-11-20', 'EN_ENQUETE'
      UNION ALL SELECT 'PV-2026-003', 'Dégradation d''un véhicule', DATE '2026-10-05', 'CLOTUREE') a
JOIN commissariat c ON c.nom = 'Commissariat de Tunis'
JOIN employes e ON e.matricule = 'CD-001'
JOIN departement d ON d.nom = 'Police judiciaire' AND d.commissariat_id = c.id;

INSERT INTO affaire (reference, description, date_creation, statut, commissariat_id, createur_id)
SELECT 'PV-SFX-2026-001', 'Escroquerie sur un site de vente en ligne', '2026-11-28', 'EN_ENQUETE', c.id, e.id
FROM commissariat c
JOIN employes e ON e.matricule = 'CC-002'
WHERE c.nom = 'Commissariat de Sfax';

INSERT INTO affaire_officier (affaire_id, officier_id)
SELECT a.id, e.id
FROM affaire a
JOIN employes e ON e.matricule = 'OFF-001'
WHERE a.reference IN ('PV-2026-002', 'PV-2026-003');

-- Demandes de coopération : une de Tunis vers Sfax, une de Sfax vers Tunis
INSERT INTO demande_cooperation (date_demande, motif, statut, commissariat_emetteur_id,
                                 commissariat_destinataire_id, initiateur_id, affaire_id)
SELECT d.date_demande, d.motif, 'EN_ATTENTE', emetteur.id, destinataire.id, emetteur.chef_id, a.id
FROM (SELECT DATE '2026-12-03' AS date_demande, 'Audition d''un témoin qui habite à Sfax' AS motif,
             'Commissariat de Tunis' AS emetteur, 'Commissariat de Sfax' AS destinataire, 'PV-2026-002' AS affaire
      UNION ALL
      SELECT DATE '2026-12-05', 'Vérification de l''identité d''un suspect domicilié à Tunis',
             'Commissariat de Sfax', 'Commissariat de Tunis', 'PV-SFX-2026-001') d
JOIN commissariat emetteur ON emetteur.nom = d.emetteur
JOIN commissariat destinataire ON destinataire.nom = d.destinataire
JOIN affaire a ON a.reference = d.affaire;

-- Comptes : un par rôle, plus le chef de Sfax (login = matricule)
INSERT INTO compte (login, mot_de_passe_hash, role, employe_id)
SELECT c.login, c.hash, c.role, e.id
FROM (SELECT 'ADM-001' AS login, '$2a$10$UKTKzWrHVFVvbglQma1CDu9VchYePdpaSlgRomp2YHjRMCvC9778e' AS hash, 'ADMINISTRATEUR' AS role
      UNION ALL SELECT 'CC-001', '$2a$10$uOH8C75dBfJat1fssjf96eTdLnCRp2H/zg4SkvoqrNGwstBqdw0A6', 'CHEF_COMMISSARIAT'
      UNION ALL SELECT 'CD-001', '$2a$10$/VYwctov/JRL1ruLsoluBed/Y0RpflyAP47MlL5MzkQdCZST2BFL2', 'CHEF_DEPARTEMENT'
      UNION ALL SELECT 'OFF-001', '$2a$10$SDqE2zI0.z.Gi2h.c1aUMe.iswiXbShsXzYdXlr1vq7lFAsJ7IWNa', 'OFFICIER'
      UNION ALL SELECT 'CC-002', '$2a$10$uOH8C75dBfJat1fssjf96eTdLnCRp2H/zg4SkvoqrNGwstBqdw0A6', 'CHEF_COMMISSARIAT') c
JOIN employes e ON e.matricule = c.login;
