# ui

Composants communs à tous les écrans. Import : `import { Bouton, Champ } from '@/shared/ui';`

| Composant | Usage |
|---|---|
| `Bouton` | `variante` = `principal` (défaut), `secondaire` ou `danger` |
| `Champ` | `titre`, `erreur` et tous les attributs d'un `<input>` |
| `PastilleStatut` | `statut` = un statut d'affaire ou de demande ; texte en français ou en arabe |
| `FenetreConfirmation` | `ouverte`, `texte`, `onConfirmer`, `onAnnuler`, `danger` |
| `BarreNavigation` | rien à passer : rôle, nom et déconnexion viennent du compte connecté ; le menu change selon le rôle (voir `menus.ts`) |
| `CadrePage` | le contenu seulement : fond, barre lumineuse, marges et barre de navigation |

Page d'essai de tous les composants : http://localhost:3000/composants
