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

/** Mêmes champs que OfficierResume.java. */
export interface OfficierAffaire {
  id: number;
  nom: string;
  grade: string;
}

/** Mêmes champs que AffaireDetail.java. */
export interface AffaireDetail extends Affaire {
  departementId: number | null;
  createur: string;
  officiers: OfficierAffaire[];
}

export const lireAffaire = (id: number) => api<AffaireDetail>(`/affaires/${id}`);

/** Mêmes champs que NouvelleAffaire.java. */
export interface NouvelleAffaire {
  reference: string;
  description: string;
}

export const creerAffaire = (demande: NouvelleAffaire) =>
  api<AffaireDetail>('/affaires', { method: 'POST', body: JSON.stringify(demande) });
