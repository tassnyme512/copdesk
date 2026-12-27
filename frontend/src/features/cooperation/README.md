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

## Qui est connecté

Le serveur trouve le commissariat dans le compte connecté (`auth/Acces.java`) : le navigateur ne
l'envoie jamais. Chaque action est inscrite au journal d'audit.

Pour essayer les deux côtés d'une demande : `CC-001` (Tunis) et `CC-002` (Sfax).

Les règles restent vérifiées par le serveur (`DemandeCooperation.java`) : seul le destinataire répond,
une seule fois, un refus a un motif, les départements se choisissent après l'acceptation et
appartiennent au destinataire.
