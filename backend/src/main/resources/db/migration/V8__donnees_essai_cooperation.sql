-- Tâche 5.7 : données d'essai de la coopération entre commissariats.
-- Le deuxième commissariat (Sfax) existe déjà depuis V7 ; il lui faut un chef et une affaire
-- pour pouvoir envoyer une demande à Tunis.

INSERT INTO employes (
    matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id
)
VALUES
    ('CC-002', 'Ben Salah', 'Hichem', 'hichem.bensalah@example.com', '00 000 022',
        'Commissaire', '2009-04-20', NULL)
ON CONFLICT (matricule) DO NOTHING;

INSERT INTO chefs_commissariat (id, date_nomination)
SELECT id, '2021-09-01'
FROM employes
WHERE matricule = 'CC-002'
  AND NOT EXISTS (SELECT 1 FROM administrateurs WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_commissariat WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM chefs_departement WHERE id = employes.id)
  AND NOT EXISTS (SELECT 1 FROM officiers WHERE id = employes.id);

UPDATE commissariat
SET chef_id = (
    SELECT chefs_commissariat.id FROM chefs_commissariat
    JOIN employes ON employes.id = chefs_commissariat.id
    WHERE employes.matricule = 'CC-002'
)
WHERE nom = 'Commissariat de Sfax'
  AND chef_id IS NULL;

INSERT INTO affaire (reference, description, date_creation, statut, commissariat_id, createur_id)
SELECT 'PV-SFX-2026-001', 'Escroquerie sur un site de vente en ligne', DATE '2026-11-28',
       'EN_ENQUETE', commissariat.id, createur.id
FROM commissariat
JOIN employes createur ON createur.matricule = 'CC-002'
WHERE commissariat.nom = 'Commissariat de Sfax'
  AND NOT EXISTS (SELECT 1 FROM affaire WHERE reference = 'PV-SFX-2026-001');

-- Une demande de Tunis vers Sfax, et une de Sfax vers Tunis :
-- chacune est « envoyée » pour l'un et « reçue » pour l'autre.
INSERT INTO demande_cooperation (
    date_demande, motif, statut,
    commissariat_emetteur_id, commissariat_destinataire_id, initiateur_id, affaire_id
)
SELECT demande.date_demande, demande.motif, 'EN_ATTENTE',
       emetteur.id, destinataire.id, emetteur.chef_id, affaire.id
FROM (
    VALUES
        (DATE '2026-12-03', 'Audition d''un témoin qui habite à Sfax',
            'Commissariat de Tunis', 'Commissariat de Sfax', 'PV-2026-002'),
        (DATE '2026-12-05', 'Vérification de l''identité d''un suspect domicilié à Tunis',
            'Commissariat de Sfax', 'Commissariat de Tunis', 'PV-SFX-2026-001')
) AS demande(date_demande, motif, emetteur_nom, destinataire_nom, affaire_reference)
JOIN commissariat emetteur ON emetteur.nom = demande.emetteur_nom
JOIN commissariat destinataire ON destinataire.nom = demande.destinataire_nom
JOIN affaire ON affaire.reference = demande.affaire_reference
WHERE emetteur.chef_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM demande_cooperation existante
      WHERE existante.affaire_id = affaire.id
        AND existante.commissariat_destinataire_id = destinataire.id
  );
