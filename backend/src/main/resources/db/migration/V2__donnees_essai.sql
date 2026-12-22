-- CopDesk : données d'essai (tâche 0.5). Toutes les personnes et affaires sont inventées.
-- Ne pas modifier ce fichier une fois fusionné dans main : ajouter V3, V4…
-- Les comptes de connexion seront ajoutés avec la tâche 1.2.

-- Deux commissariats : le second servira à tester la coopération (lot 5)
INSERT INTO commissariat (nom, adresse, telephone) VALUES
    ('Commissariat de Tunis', 'Adresse d''essai 1, Tunis', '00 000 001'),
    ('Commissariat de Sfax',  'Adresse d''essai 2, Sfax',  '00 000 002');

INSERT INTO departement (nom, description, commissariat_id) VALUES
    ('Police judiciaire', 'Enquêtes sur les crimes et délits',
        (SELECT id FROM commissariat WHERE nom = 'Commissariat de Tunis')),
    ('Sécurité publique', 'Plaintes et maintien de l''ordre',
        (SELECT id FROM commissariat WHERE nom = 'Commissariat de Tunis'));

-- Un employé par rôle
INSERT INTO employe (type, matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id,
                     specialite, fonction, date_nomination, niveau_acces) VALUES
    ('ADMINISTRATEUR', 'ADM-001', 'Mansouri', 'Leila', 'leila.mansouri@example.com', '00 000 011',
        'Administrateur', '2018-03-01', NULL, NULL, NULL, NULL, 'COMPLET'),
    ('CHEF_COMMISSARIAT', 'CC-001', 'Trabelsi', 'Samia', 'samia.trabelsi@example.com', '00 000 012',
        'Commissaire', '2008-09-15', NULL, NULL, NULL, '2022-01-10', NULL),
    ('CHEF_DEPARTEMENT', 'CD-001', 'Gharbi', 'Nabil', 'nabil.gharbi@example.com', '00 000 013',
        'Commandant', '2012-06-01', (SELECT id FROM departement WHERE nom = 'Police judiciaire'),
        NULL, 'Chef de la police judiciaire', '2023-05-02', NULL),
    ('OFFICIER', 'OFF-001', 'Jaziri', 'Karim', 'karim.jaziri@example.com', '00 000 014',
        'Lieutenant', '2019-02-18', (SELECT id FROM departement WHERE nom = 'Police judiciaire'),
        'Vols et cambriolages', NULL, NULL, NULL);

-- Qui dirige quoi
UPDATE commissariat SET chef_id = (SELECT id FROM employe WHERE matricule = 'CC-001')
    WHERE nom = 'Commissariat de Tunis';
UPDATE departement SET chef_id = (SELECT id FROM employe WHERE matricule = 'CD-001')
    WHERE nom = 'Police judiciaire';

-- Trois affaires, avec trois statuts différents
INSERT INTO affaire (reference, description, date_creation, statut, commissariat_id, createur_id, departement_id)
SELECT a.reference, a.description, a.date_creation, a.statut, c.id, e.id, d.id
FROM (VALUES
        ('PV-2026-001', 'Vol d''un téléphone dans un café',  DATE '2026-12-02', 'OUVERTE'),
        ('PV-2026-002', 'Cambriolage d''un appartement',     DATE '2026-11-20', 'EN_ENQUETE'),
        ('PV-2026-003', 'Dégradation d''un véhicule',        DATE '2026-10-05', 'CLOTUREE')
     ) AS a (reference, description, date_creation, statut)
CROSS JOIN commissariat c
CROSS JOIN employe e
CROSS JOIN departement d
WHERE c.nom = 'Commissariat de Tunis'
  AND e.matricule = 'CD-001'
  AND d.nom = 'Police judiciaire';

-- Les deux dernières sont confiées à l'officier ; PV-2026-001 reste à affecter (tâche 3.6)
INSERT INTO affaire_officier (affaire_id, officier_id)
SELECT a.id, e.id
FROM affaire a CROSS JOIN employe e
WHERE a.reference IN ('PV-2026-002', 'PV-2026-003')
  AND e.matricule = 'OFF-001';
