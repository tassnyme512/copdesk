import { api } from './api';

export interface Statistiques {
  totaux: Record<'affaires' | 'personnes' | 'employes' | 'departements', number>;
  parStatut: Record<string, number>;
  parDepartement: Record<string, number>;
}

export const lireStatistiques = () => api<Statistiques>('/statistiques');
