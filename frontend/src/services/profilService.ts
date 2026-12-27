import type { RoleCompte } from '@/shared/constants/enums';
import { api } from './api';

/** Mêmes champs que ProfilResume.java. Jamais de mot de passe. */
export interface Profil {
  login: string;
  role: RoleCompte;
  actif: boolean;
  langue: 'fr' | 'ar';
  matricule: string;
  nom: string;
  prenom: string;
  grade: string | null;
  email: string | null;
  telephone: string | null;
  dateEmbauche: string | null;
  departement: string | null;
  commissariat: string | null;
}

/** GET /api/profil (tâche 1.11) : le profil de la personne connectée. */
export const lireProfil = () => api<Profil>('/profil');

/** PUT /api/profil/mot-de-passe. Un ancien mot de passe faux lance ErreurApi(400). */
export const changerMotDePasse = (actuel: string, nouveau: string) =>
  api<void>('/profil/mot-de-passe', { method: 'PUT', body: JSON.stringify({ actuel, nouveau }) });

/** PUT /api/profil/langue. */
export const changerLangue = (langue: 'fr' | 'ar') =>
  api<void>('/profil/langue', { method: 'PUT', body: JSON.stringify({ langue }) });
