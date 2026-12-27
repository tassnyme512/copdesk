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

/** Mêmes champs que EmployeSansCompte.java (tâche 1.9). */
export interface EmployeSansCompte {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  grade: string | null;
  roleConseille: RoleCompte;
}

export interface NouveauCompte {
  employeId: number;
  login: string;
  motDePasse: string;
  role: RoleCompte;
  langue: 'fr' | 'ar';
}

/** GET /api/comptes/employes-sans-compte : les employés qui n'ont pas encore de compte. */
export const listerEmployesSansCompte = () => api<EmployeSansCompte[]>('/comptes/employes-sans-compte');

/** POST /api/comptes (tâche 1.9). Login déjà pris ou employé qui a déjà un compte : ErreurApi(409). */
export const creerCompte = (compte: NouveauCompte) =>
  api<CompteResume>('/comptes', { method: 'POST', body: JSON.stringify(compte) });

/** GET /api/comptes/{id} (tâche 1.10). */
export const lireCompte = (id: number) => api<CompteResume>(`/comptes/${id}`);

/**
 * PUT /api/comptes/{id} (tâche 1.10) : rôle, langue et statut.
 * L'administrateur qui essaie de se désactiver ou de retirer son propre rôle reçoit ErreurApi(409).
 */
export const modifierCompte = (id: number, modif: { role: RoleCompte; langue: 'fr' | 'ar'; actif: boolean }) =>
  api<CompteResume>(`/comptes/${id}`, { method: 'PUT', body: JSON.stringify(modif) });
