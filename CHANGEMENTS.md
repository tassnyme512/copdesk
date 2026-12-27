# Ce qui a changé

## Sécurité
- Chaque route est réservée aux rôles concernés ; le périmètre (mes affaires, mon département, mon commissariat) est vérifié par le serveur (`auth/Acces.java`).
- La coopération lit le commissariat dans le compte, plus dans le navigateur.
- Les formulaires du personnel envoient le jeton CSRF.
- Supprimer un employé qui a un compte ou un historique affiche un message au lieu d'une erreur.

## Métier
- Affaires : créer, affecter, ajouter plainte / arrestation / enquête, lier une personne, clôturer, archiver.
- Personnes : liste, fiche, création et modification sur la vraie base (migration `V10`).
- Statistiques et recherche sur les vraies données ; page « Mon équipe ».
- Journal d'audit étendu à tous les modules.

## Interface
- Barre de navigation avec le bon rôle et une déconnexion qui marche.
- Pages protégées selon le rôle ; messages d'erreur du serveur affichés.
- Les écrans personnes, statistiques et recherche ont été réécrits dans un style commun, plus simple que l'ancienne maquette.

## Vérifié / non vérifié
- Frontend : compile ; quelques écrans regardés avec des données d'exemple.
- Backend : **ni compilé ni exécuté**. Lancer `.\mvnw.cmd test` puis tester l'application.

## Reste à faire
- Module personnel : traduction arabe et mise en page adaptative.
- Données d'essai (`V7` à `V9`) à sortir des migrations principales avant une vraie mise en service.
- Un nouveau département est rattaché au premier commissariat.
- Tests automatiques des erreurs 401 / 403.
