import type { RoleCompte } from '@/shared/constants/enums';
import { api } from './api';

/** Mêmes champs que UtilisateurConnecte.java. Jamais de mot de passe. */
export interface Utilisateur {
  login: string;
  nom: string;
  prenom: string;
  role: RoleCompte;
  langue: 'fr' | 'ar';
}

/** POST /api/auth/connexion (tâche 1.3). Un mauvais mot de passe lance ErreurApi(401). */
export const seConnecter = (login: string, motDePasse: string) =>
  api<Utilisateur>('/auth/connexion', {
    method: 'POST',
    body: JSON.stringify({ login, motDePasse }),
  });

/** GET /api/auth/moi (tâche 1.4). Sans connexion : ErreurApi(401). */
export const lireUtilisateur = () => api<Utilisateur>('/auth/moi');

/** POST /api/auth/deconnexion (tâche 1.4). */
export const seDeconnecter = () => api<void>('/auth/deconnexion', { method: 'POST' });
