# Données d'essai

Comptes, affaires et demandes de démonstration. Ils ne servent qu'en développement et en soutenance.

- `V2__donnees_essai.sql` : un compte par rôle (ADM-001, CC-001, CD-001, OFF-001, CC-002) et trois affaires.
- `V4__donnees_soutenance.sql` : de quoi faire une démonstration vivante. Une cheffe de la sécurité
  publique (CD-002), trois officiers (OFF-002 Inspecteur, OFF-003 Brigadier, qui voit les données
  sensibles masquées, OFF-004), un employé sans compte (OFF-005), sept personnes, six affaires de plus
  à tous les statuts avec leurs procédures, deux départements à Sfax, une demande refusée et un
  journal d'audit.

Mot de passe de tous les comptes : `Copdesk2026`.

- En développement, Flyway lit `db/migration` **et** ce dossier (voir `application.properties`).
- En production (`--spring.profiles.active=production`), il lit seulement `db/migration` :
  la base ne contient aucune donnée d'essai.

V2 passe juste après le schéma (V1), V4 après la conversion des rôles en enums (V3).
Une nouvelle donnée d’essai va ici, avec le prochain numéro libre des deux dossiers réunis.
