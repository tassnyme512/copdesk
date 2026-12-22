import { api } from '@/services/api';

export interface Departement {
  id: number;
  nom: string;
  description: string | null;
  commissariatId: number;
}

/** Récupère tous les départements depuis le backend. */
export const getDepartements = () => api<Departement[]>('/departements');
