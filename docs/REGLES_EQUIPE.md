# Règles de l'équipe CopDesk

Ces règles évitent qu'une pull request casse le travail des autres, comme après la PR #43
(114 fichiers de tous les lots modifiés en une fois, 5 pull requests ouvertes devenues impossibles à fusionner).

## Avant de coder

1. Partir d'un `main` à jour : `git checkout main`, puis `git pull`.
2. Une tâche = une branche = une pull request. Nom de branche : `feature/lotN-sujet` ou `fix/sujet`.

## Pendant

3. **On ne réécrit pas les pages d'un autre lot sans le prévenir.** Si une page d'un camarade doit changer
   (maquette, style commun), on lui en parle d'abord, ou on lui laisse faire la modification.
4. **Les petites pull requests passent mieux.** Au-delà d'une vingtaine de fichiers, découper.
5. **Une migration fusionnée ne se modifie plus.** Pour changer la base, on ajoute la migration suivante
   (V15, V16…). Avant de pousser, vérifier que personne n'a déjà pris ce numéro dans `main`.
6. Les fichiers communs (`routes.tsx`, `fr.json`, `ar.json`, `menus.ts`, `SecurityConfig.java`) :
   on ajoute ses lignes, on ne remet pas en forme tout le fichier.

## Avant de fusionner

7. Mettre sa branche à jour avec `main` (`git pull origin main`) et régler les conflits chez soi.
8. Vérifier que tout démarre : `npm run build` dans `frontend`, et le backend avec une base neuve
   (`docker compose down -v`, puis `docker compose up -d`).
9. Une pull request restée ouverte plus de deux jours : la mettre à jour ou la fermer.
