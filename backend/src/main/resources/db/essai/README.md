# Données d'essai

Comptes, affaires et demandes de démonstration (ADM-001, CC-001, CD-001, OFF-001, CC-002 ;
mot de passe `Copdesk2026`). Ils ne servent qu'en développement et en soutenance.

- En développement, Flyway lit `db/migration` **et** ce dossier (voir `application.properties`).
- En production (`--spring.profiles.active=production`), il lit seulement `db/migration` :
  la base ne contient aucune donnée d'essai.

Les numéros (V7, V8, V9, V12) sont gardés : les bases déjà créées ne voient aucun changement.
Une nouvelle donnée d’essai va ici, avec le prochain numéro libre des deux dossiers réunis.
