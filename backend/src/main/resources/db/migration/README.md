# Changements de la base (Flyway, MySQL)

Un fichier par changement, numéroté : `V1__schema_copdesk.sql`, `V3__roles_en_enum.sql`…
(deux tirets bas après le numéro). Flyway les applique une seule fois, dans l'ordre, au démarrage.

- `V1` : tout le schéma (tables, clés, contraintes).
- `V2` : données d'essai, dans `../essai` (seulement en développement).
- `V3` et suivants : les changements ajoutés ensuite.

Ne jamais modifier un fichier déjà partagé : en ajouter un nouveau, avec le numéro suivant.
