import type { RoleCompte } from '@/shared/constants/enums';
import { api } from './api';

/** Mêmes champs que CompteResume.java. Jamais de mot de passe. */
export interface CompteResume {
  id: number;
  login: string;
  role: RoleCompte;
  actif: boolean;
  langue: 'fr' | 'ar';
  matricule: string;
  nom: string;
  prenom: string;
}

/** GET /api/comptes (tâche 1.8), réservé à l'administrateur. */
export const listerComptes = () => api<CompteResume[]>('/comptes');
