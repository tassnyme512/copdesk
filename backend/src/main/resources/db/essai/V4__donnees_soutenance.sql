-- Données de démonstration supplémentaires pour la soutenance (développement seulement, voir README.md).
-- Elles complètent V2 : plus d'employés, des personnes, des affaires à tous les statuts avec leurs
-- procédures, des départements à Sfax (pour la coopération), une demande refusée et un journal d'audit.
-- Mot de passe des nouveaux comptes : Copdesk2026 (seul le hachage BCrypt est gardé).

-- Départements de Sfax (le chef de Sfax peut ainsi choisir ses départements après une acceptation)
INSERT INTO departement (nom, description, commissariat_id)
SELECT d.nom, d.description, c.id
FROM (SELECT 'Police judiciaire' AS nom, 'Enquêtes sur les crimes et délits' AS description
      UNION ALL
      SELECT 'Brigade économique et financière', 'Fraudes, escroqueries et contrefaçons') d
JOIN commissariat c ON c.nom = 'Commissariat de Sfax';

-- Employés de Tunis
INSERT INTO employes (matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id)
SELECT e.matricule, e.nom, e.prenom, e.email, e.telephone, e.grade, e.date_embauche, d.id
FROM (SELECT 'CD-002' AS matricule, 'Haddad' AS nom, 'Amira' AS prenom, 'amira.haddad@example.com' AS email,
             '00 000 015' AS telephone, 'Commandant' AS grade, DATE '2011-10-03' AS date_embauche,
             'Sécurité publique' AS departement
      UNION ALL SELECT 'OFF-002', 'Brahmi', 'Youssef', 'youssef.brahmi@example.com', '00 000 016',
             'Inspecteur', DATE '2020-09-14', 'Police judiciaire'
      UNION ALL SELECT 'OFF-003', 'Chebbi', 'Meriem', 'meriem.chebbi@example.com', '00 000 017',
             'Brigadier', DATE '2023-01-09', 'Police judiciaire'
      UNION ALL SELECT 'OFF-004', 'Ferchichi', 'Sami', 'sami.ferchichi@example.com', '00 000 018',
             'Inspecteur principal', DATE '2016-05-23', 'Sécurité publique'
      UNION ALL SELECT 'OFF-005', 'Khelifi', 'Ines', 'ines.khelifi@example.com', '00 000 019',
             'Capitaine', DATE '2014-11-17', 'Sécurité publique') e
JOIN commissariat c ON c.nom = 'Commissariat de Tunis'
JOIN departement d ON d.nom = e.departement AND d.commissariat_id = c.id;

INSERT INTO chefs_departement (id, fonction, date_nomination)
SELECT id, 'Cheffe de la sécurité publique', '2024-02-12' FROM employes WHERE matricule = 'CD-002';
INSERT INTO officiers (id, specialite)
SELECT id, s.specialite
FROM employes e
JOIN (SELECT 'OFF-002' AS matricule, 'Vols avec violence' AS specialite
      UNION ALL SELECT 'OFF-003', 'Accueil des plaintes'
      UNION ALL SELECT 'OFF-004', 'Circulation et accidents'
      UNION ALL SELECT 'OFF-005', 'Ordre public') s ON s.matricule = e.matricule;

UPDATE departement d
JOIN commissariat c ON c.id = d.commissariat_id AND c.nom = 'Commissariat de Tunis'
JOIN employes e ON e.matricule = 'CD-002'
SET d.chef_departement_id = e.id
WHERE d.nom = 'Sécurité publique';

-- Comptes (OFF-005 n'a pas de compte : l'administrateur peut lui en créer un pendant la démonstration)
INSERT INTO compte (login, mot_de_passe_hash, role, employe_id)
SELECT c.login, '$2a$10$SDqE2zI0.z.Gi2h.c1aUMe.iswiXbShsXzYdXlr1vq7lFAsJ7IWNa', c.role, e.id
FROM (SELECT 'CD-002' AS login, 'CHEF_DEPARTEMENT' AS role
      UNION ALL SELECT 'OFF-002', 'OFFICIER'
      UNION ALL SELECT 'OFF-003', 'OFFICIER'
      UNION ALL SELECT 'OFF-004', 'OFFICIER') c
JOIN employes e ON e.matricule = c.login;

-- Personnes (toutes inventées)
INSERT INTO personne (nom, prenom, cin, telephone, adresse, type_identite, date_naissance, nationalite, email, observations) VALUES
    ('Ben Amor', 'Walid', '08123456', '00 111 201', 'Rue d''essai 12, Tunis', 'PHYSIQUE', '1994-04-11', 'Tunisienne', NULL, 'Déjà connu pour des vols à l''arraché'),
    ('Sassi', 'Hela', '09234567', '00 111 202', 'Rue d''essai 30, La Marsa', 'PHYSIQUE', '1988-09-02', 'Tunisienne', 'hela.sassi@example.com', NULL),
    ('Mejri', 'Anis', '07345678', '00 111 203', 'Rue d''essai 7, Tunis', 'PHYSIQUE', '1979-01-25', 'Tunisienne', NULL, 'Commerçant, témoin de la scène'),
    ('Toumi', 'Rania', '11456789', '00 111 204', 'Rue d''essai 18, Ariana', 'PHYSIQUE', '1997-06-30', 'Tunisienne', 'rania.toumi@example.com', NULL),
    ('Kacem', 'Fares', '06567890', '00 111 205', 'Rue d''essai 3, Ben Arous', 'PHYSIQUE', '1990-12-08', 'Tunisienne', NULL, NULL),
    ('Bouzid', 'Nadia', '05678901', '00 111 206', 'Cabinet d''essai, Tunis', 'PHYSIQUE', '1982-03-14', 'Tunisienne', 'nadia.bouzid@example.com', 'Avocate'),
    ('TechShop SARL', 'Société', NULL, '00 111 207', 'Zone industrielle d''essai, Ben Arous', 'MORALE', NULL, 'Tunisienne', 'contact@techshop.example.com', 'Entreprise victime d''un vol de marchandises');

-- Affaires de Tunis (références de 2026 : la première affaire créée pendant la démonstration sera PV-2027-001)
INSERT INTO affaire (reference, description, date_creation, statut, commissariat_id, createur_id, departement_id)
SELECT a.reference, a.description, a.date_creation, a.statut, c.id, e.id, d.id
FROM (SELECT 'PV-2026-004' AS reference, 'Vol à l''arraché sur l''avenue Habib Bourguiba' AS description,
             DATE '2026-12-10' AS date_creation, 'EN_ENQUETE' AS statut, 'CD-001' AS createur, 'Police judiciaire' AS departement
      UNION ALL SELECT 'PV-2026-005', 'Agression dans un parking souterrain', DATE '2026-12-15', 'OUVERTE', 'CD-001', 'Police judiciaire'
      UNION ALL SELECT 'PV-2026-006', 'Fraude à la carte bancaire dans un supermarché', DATE '2026-11-02', 'ARCHIVEE', 'CD-001', 'Police judiciaire'
      UNION ALL SELECT 'PV-2026-007', 'Tapage nocturne répété dans un immeuble', DATE '2026-12-18', 'OUVERTE', 'CD-002', 'Sécurité publique'
      UNION ALL SELECT 'PV-2026-008', 'Accident de la route avec délit de fuite', DATE '2026-12-01', 'CLOTUREE', 'CD-002', 'Sécurité publique'
      UNION ALL SELECT 'PV-2026-009', 'Vol de marchandises dans un entrepôt', DATE '2026-12-20', 'OUVERTE', 'CD-001', 'Police judiciaire') a
JOIN commissariat c ON c.nom = 'Commissariat de Tunis'
JOIN employes e ON e.matricule = a.createur
JOIN departement d ON d.nom = a.departement AND d.commissariat_id = c.id;

-- Affaire de Sfax
INSERT INTO affaire (reference, description, date_creation, statut, commissariat_id, createur_id, departement_id)
SELECT 'PV-SFX-2026-002', 'Contrefaçon de produits électroniques', '2026-12-08', 'EN_ENQUETE', c.id, e.id, d.id
FROM commissariat c
JOIN employes e ON e.matricule = 'CC-002'
JOIN departement d ON d.commissariat_id = c.id AND d.nom = 'Brigade économique et financière'
WHERE c.nom = 'Commissariat de Sfax';

-- Officiers chargés (PV-2026-009 reste à affecter par le chef)
INSERT INTO affaire_officier (affaire_id, officier_id)
SELECT a.id, e.id
FROM (SELECT 'PV-2026-004' AS reference, 'OFF-002' AS matricule
      UNION ALL SELECT 'PV-2026-004', 'OFF-003'
      UNION ALL SELECT 'PV-2026-005', 'OFF-003'
      UNION ALL SELECT 'PV-2026-006', 'OFF-001'
      UNION ALL SELECT 'PV-2026-007', 'OFF-004'
      UNION ALL SELECT 'PV-2026-008', 'OFF-004') x
JOIN affaire a ON a.reference = x.reference
JOIN employes e ON e.matricule = x.matricule;

-- Procédures, dans l'ordre des règles : une affaire « En enquête » a un rapport d'enquête,
-- une affaire clôturée ou archivée aussi.
INSERT INTO procedure_affaire (type, description, date_procedure, affaire_id, officier_id, personne_id)
SELECT p.type, p.description, p.date_procedure, a.id, o.id, pe.id
FROM (SELECT 'PLAINTE' AS type, 'La victime déclare s''être fait arracher son téléphone en sortant du café.' AS description,
             TIMESTAMP '2026-11-21 09:30:00' AS date_procedure, 'PV-2026-002' AS reference, 'OFF-001' AS officier, NULL AS cin
      UNION ALL SELECT 'ENQUETE', 'Visionnage des caméras du quartier : un suspect est identifié.', TIMESTAMP '2026-11-25 15:00:00', 'PV-2026-002', 'OFF-001', NULL
      UNION ALL SELECT 'PLAINTE', 'Le propriétaire constate des rayures et un rétroviseur cassé.', TIMESTAMP '2026-10-05 10:15:00', 'PV-2026-003', 'OFF-001', NULL
      UNION ALL SELECT 'ENQUETE', 'Le responsable a remboursé les dégâts ; l''enquête est terminée.', TIMESTAMP '2026-10-20 11:00:00', 'PV-2026-003', 'OFF-001', NULL
      UNION ALL SELECT 'PLAINTE', 'Hela Sassi se fait arracher son sac ; un commerçant a tout vu.', TIMESTAMP '2026-12-10 18:40:00', 'PV-2026-004', 'OFF-002', '09234567'
      UNION ALL SELECT 'ENQUETE', 'Le témoin reconnaît Walid Ben Amor sur les photos présentées.', TIMESTAMP '2026-12-14 10:00:00', 'PV-2026-004', 'OFF-002', '07345678'
      UNION ALL SELECT 'PLAINTE', 'Une automobiliste signale une agression au niveau -2 du parking.', TIMESTAMP '2026-12-15 21:10:00', 'PV-2026-005', 'OFF-003', NULL
      UNION ALL SELECT 'PLAINTE', 'Rania Toumi découvre des achats qu''elle n''a pas faits sur sa carte.', TIMESTAMP '2026-11-02 09:00:00', 'PV-2026-006', 'OFF-001', '11456789'
      UNION ALL SELECT 'ENQUETE', 'Les enregistrements du supermarché désignent Fares Kacem.', TIMESTAMP '2026-11-09 14:30:00', 'PV-2026-006', 'OFF-001', NULL
      UNION ALL SELECT 'ARRESTATION', 'Fares Kacem est arrêté à son domicile et reconnaît les faits.', TIMESTAMP '2026-11-12 07:45:00', 'PV-2026-006', 'OFF-001', '06567890'
      UNION ALL SELECT 'PLAINTE', 'Les voisins signalent du bruit chaque nuit au 4e étage.', TIMESTAMP '2026-12-18 23:20:00', 'PV-2026-007', 'OFF-004', NULL
      UNION ALL SELECT 'PLAINTE', 'Un piéton est renversé ; la voiture ne s''arrête pas.', TIMESTAMP '2026-12-01 08:05:00', 'PV-2026-008', 'OFF-004', NULL
      UNION ALL SELECT 'ENQUETE', 'La plaque relevée par un témoin mène au conducteur, qui se présente.', TIMESTAMP '2026-12-06 16:20:00', 'PV-2026-008', 'OFF-004', NULL) p
JOIN affaire a ON a.reference = p.reference
JOIN employes o ON o.matricule = p.officier
LEFT JOIN personne pe ON pe.cin = p.cin;

-- Personnes liées aux affaires
INSERT INTO implication (affaire_id, personne_id, role, date_implication, remarque)
SELECT a.id, pe.id, i.role, i.date_implication, i.remarque
FROM (SELECT 'PV-2026-004' AS reference, '09234567' AS cin, 'VICTIME' AS role, DATE '2026-12-10' AS date_implication, 'A porté plainte le soir même' AS remarque
      UNION ALL SELECT 'PV-2026-004', '08123456', 'SUSPECT', DATE '2026-12-14', 'Reconnu par le témoin'
      UNION ALL SELECT 'PV-2026-004', '07345678', 'TEMOIN', DATE '2026-12-10', NULL
      UNION ALL SELECT 'PV-2026-006', '11456789', 'PLAIGNANT', DATE '2026-11-02', NULL
      UNION ALL SELECT 'PV-2026-006', '06567890', 'CRIMINEL', DATE '2026-11-12', 'A reconnu les faits'
      UNION ALL SELECT 'PV-2026-006', '05678901', 'AVOCAT', DATE '2026-11-12', 'Avocate de Fares Kacem') i
JOIN affaire a ON a.reference = i.reference
JOIN personne pe ON pe.cin = i.cin;

INSERT INTO implication (affaire_id, personne_id, role, date_implication, remarque)
SELECT a.id, pe.id, 'PLAIGNANT', '2026-12-20', 'Représentée par son gérant'
FROM affaire a
JOIN personne pe ON pe.nom = 'TechShop SARL'
WHERE a.reference = 'PV-2026-009';

-- Une demande déjà traitée : Sfax demande à Tunis, Tunis refuse avec un motif
INSERT INTO demande_cooperation (date_demande, date_reponse, motif, motif_refus, statut, commissariat_emetteur_id,
                                 commissariat_destinataire_id, initiateur_id, affaire_id)
SELECT '2026-12-09', '2026-12-11', 'Recherche d''un entrepôt de produits contrefaits à Tunis',
       'Aucun département disponible cette semaine ; nouvelle demande possible en janvier', 'REFUSEE',
       emetteur.id, destinataire.id, emetteur.chef_id, a.id
FROM commissariat emetteur
JOIN commissariat destinataire ON destinataire.nom = 'Commissariat de Tunis'
JOIN affaire a ON a.reference = 'PV-SFX-2026-002'
WHERE emetteur.nom = 'Commissariat de Sfax';

-- Journal d'audit : quelques actions passées, pour que l'écran de l'administrateur ne soit pas vide
INSERT INTO audit_log (action, date_action, details, ip, employe_id)
SELECT j.action, j.date_action, j.details, '127.0.0.1', e.id
FROM (SELECT 'CONNEXION' AS action, TIMESTAMP '2026-12-20 08:02:11' AS date_action, 'Connexion réussie' AS details, 'ADM-001' AS matricule
      UNION ALL SELECT 'COMPTE_CREE', TIMESTAMP '2026-12-20 08:05:40', 'Compte OFF-004 créé (OFFICIER)', 'ADM-001'
      UNION ALL SELECT 'CONNEXION_REFUSEE', TIMESTAMP '2026-12-20 09:12:03', 'Mot de passe incorrect pour OFF-003', 'OFF-003'
      UNION ALL SELECT 'AFFAIRE_CREEE', TIMESTAMP '2026-12-20 10:30:00', 'Affaire PV-2026-009 créée', 'CD-001'
      UNION ALL SELECT 'PROCEDURE_AJOUTEE', TIMESTAMP '2026-12-14 10:00:00', 'Rapport d''enquête ajouté à PV-2026-004', 'OFF-002'
      UNION ALL SELECT 'AFFAIRE_CLOTUREE', TIMESTAMP '2026-12-07 09:00:00', 'Affaire PV-2026-008 clôturée', 'OFF-004'
      UNION ALL SELECT 'DEMANDE_REFUSEE', TIMESTAMP '2026-12-11 11:45:00', 'Demande de Sfax refusée', 'CC-001') j
JOIN employes e ON e.matricule = j.matricule;
