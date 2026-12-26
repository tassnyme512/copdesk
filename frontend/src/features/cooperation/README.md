# cooperation

Demandes envoyées et reçues, départements impliqués. Réservé au chef de commissariat.

| Fichier | Rôle | Tâche |
|---|---|---|
| `PageDemandesRecues.tsx` | `/cooperation/recues` : Accepter / Refuser, puis choisir les départements | 5.7, 5.9, 5.10 |
| `PageDemandesEnvoyees.tsx` | `/cooperation/envoyees` : bouton « Nouvelle demande » | 5.7, 5.8 |
| `FormulaireDemande.tsx` | Commissariat, affaire, motif (tous obligatoires) | 5.8 |
| `FenetreRefus.tsx` | Motif obligatoire pour un refus | 5.9 |
| `FenetreDepartements.tsx` | Cases à cocher des départements | 5.10 |
| `ListeDemandes.tsx` | Écran commun aux deux pages, sur le modèle de « Mes affaires » : titre, onglets, recherche, filtres, tableau, pagination | 5.6, 5.7 |
| `useDemandes.ts`, `TableauDemandes.tsx`, `OngletsCooperation.tsx` | Chargement, tableau, onglets | 5.6, 5.7 |

Les appels au serveur sont dans `services/cooperationService.ts`, les routes dans
`backend/.../cooperation/CooperationController.java`.

## Qui peut faire quoi

Le navigateur n'envoie jamais le commissariat : le serveur le retrouve à partir du compte connecté
(`CooperationService.commissariatDuChef`). Un chef ne voit et ne traite donc que les demandes du sien.
Les autres rôles sont renvoyés à leur accueil (`ReserveAuRole`) et refusés par le serveur (403).

Pour essayer des deux côtés : `CC-001` dirige Tunis, `CC-002` dirige Sfax (mot de passe dans `V9`).
Chaque envoi, réponse et choix de départements est écrit dans le journal d'audit.

Les règles sont vérifiées par le serveur (`DemandeCooperation.java`) : seul le destinataire répond,
une seule fois, un refus a un motif, les départements se choisissent après l'acceptation et
appartiennent au destinataire.
