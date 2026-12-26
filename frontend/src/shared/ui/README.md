# ui

Composants communs à tous les écrans. Import : `import { Bouton, Champ } from '@/shared/ui';`

| Composant | Usage |
|---|---|
| `Bouton` | `variante` = `principal` (défaut), `secondaire` ou `danger` |
| `Champ` | `titre`, `erreur` et tous les attributs d'un `<input>` |
| `PastilleStatut` | `statut` = un statut d'affaire ou de demande ; texte en français ou en arabe |
| `FenetreConfirmation` | `ouverte`, `texte`, `onConfirmer`, `onAnnuler`, `danger` |
| `BarreNavigation` | `<BarreNavigation />` suffit : elle lit la personne connectée (nom, rôle, menu de `menus.ts`) et la déconnecte |
| `CadrePage` | Fond, barre lumineuse, marges et barre de navigation autour du contenu : `<CadrePage>…</CadrePage>` |

Page d'essai de tous les composants : http://localhost:3000/composants
