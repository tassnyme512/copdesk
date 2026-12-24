import type { StatutAffaire } from '@/shared/constants/enums';
import { api } from './api';

/** Mêmes champs que AffaireResume.java. */
export interface Affaire {
  id: number;
  reference: string;
  description: string;
  /** Format « 2026-12-02 ». */
  dateCreation: string;
  statut: StatutAffaire;
  departement: string | null;
}

export const listerAffaires = () => api<Affaire[]>('/affaires');
