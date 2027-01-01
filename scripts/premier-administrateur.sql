-- Premier administrateur d'une base de production (créée sans les données d'essai).
-- 1. Remplacer le matricule, le nom, le prénom et l'e-mail ci-dessous.
-- 2. Lancer, à la racine du dépôt :
--      docker compose exec -T -e MYSQL_PWD=<DB_PASSWORD du fichier .env> db mysql -u copdesk copdesk < scripts/premier-administrateur.sql
-- 3. Se connecter avec le matricule et le mot de passe de départ « Copdesk2026 »,
--    puis le changer tout de suite dans « Mon profil ».

BEGIN;

INSERT INTO employes (matricule, nom, prenom, email, telephone, grade, date_embauche, departement_id)
VALUES ('ADM-001', 'Nom', 'Prénom', 'admin@exemple.tn', NULL, 'Administrateur', CURRENT_DATE, NULL);

INSERT INTO administrateurs (id, niveau_acces)
SELECT id, 'COMPLET' FROM employes WHERE matricule = 'ADM-001';

-- Hachage BCrypt de « Copdesk2026 » (le mot de passe en clair n'est jamais enregistré)
INSERT INTO compte (login, mot_de_passe_hash, role, employe_id)
SELECT matricule, '$2a$10$UKTKzWrHVFVvbglQma1CDu9VchYePdpaSlgRomp2YHjRMCvC9778e', 'ADMINISTRATEUR', id
FROM employes WHERE matricule = 'ADM-001';

COMMIT;
