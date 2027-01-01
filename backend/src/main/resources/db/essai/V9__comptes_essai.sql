-- Tâche 1.2 : un compte d'essai par rôle, reliés aux employés de V7.
-- Login = matricule de l'employé (l'écran de connexion demande le matricule).
-- Mot de passe des quatre comptes : Copdesk2026
-- La base ne garde que le hachage BCrypt, jamais le mot de passe en clair.

INSERT INTO compte (login, mot_de_passe_hash, role, employe_id)
SELECT c.login, c.hash, c.role, e.id
FROM (VALUES
    ('ADM-001', '$2a$10$UKTKzWrHVFVvbglQma1CDu9VchYePdpaSlgRomp2YHjRMCvC9778e', 'ADMINISTRATEUR',    'ADM-001'),
    ('CC-001',  '$2a$10$uOH8C75dBfJat1fssjf96eTdLnCRp2H/zg4SkvoqrNGwstBqdw0A6', 'CHEF_COMMISSARIAT', 'CC-001'),
    ('CD-001',  '$2a$10$/VYwctov/JRL1ruLsoluBed/Y0RpflyAP47MlL5MzkQdCZST2BFL2', 'CHEF_DEPARTEMENT',  'CD-001'),
    ('OFF-001', '$2a$10$SDqE2zI0.z.Gi2h.c1aUMe.iswiXbShsXzYdXlr1vq7lFAsJ7IWNa', 'OFFICIER',          'OFF-001')
) AS c (login, hash, role, matricule)
JOIN employes e ON e.matricule = c.matricule
ON CONFLICT (login) DO NOTHING;
