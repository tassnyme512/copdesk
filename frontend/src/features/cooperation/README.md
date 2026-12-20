# cooperation

Demandes envoyées et reçues, départements impliqués.

| Fichier | Rôle | Tâche |
|---|---|---|
| `PageDemandesRecues.tsx` | `/cooperation/recues` : liste, boutons Accepter / Refuser | 5.6, 5.9 |
| `PageDemandesEnvoyees.tsx` | `/cooperation/envoyees` : liste, bouton « Nouvelle demande » | 5.6, 5.8 |
| `OngletsCooperation.tsx` | Onglets Reçues / Envoyées | 5.6 |
| `TableauDemandes.tsx` | Tableau commun aux deux pages | 5.6 |
| `FormulaireDemande.tsx` | Commissariat, affaire, motif (tous obligatoires) | 5.8 |
| `FenetreRefus.tsx` | Motif obligatoire pour un refus | 5.9 |
| `donneesExemple.ts` | Données écrites à la main | 5.6 |

## Ce qui reste à brancher

Pour l'instant tout se passe dans la page : recharger remet les exemples.

- **5.7** : remplacer `donneesExemple.ts` par `GET /api/cooperations` (attend 3.2 et les tables de 0.4).
- **5.8** : envoyer le formulaire avec `POST /api/cooperations` ; le serveur donne la référence, la date et le statut « En attente ».
- **5.9** : `PUT /api/cooperations/{id}/reponse`. Le serveur doit refuser une réponse si la demande n'est plus « En attente » et si le commissariat n'est pas celui qui l'a reçue : cacher les boutons ne suffit pas.
- **5.10** : choix des départements après l'acceptation (attend 2.2).
