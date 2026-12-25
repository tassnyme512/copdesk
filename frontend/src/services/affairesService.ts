import type { StatutAffaire } from '@/shared/constants/enums';
import { api } from './api';

interface AffaireBase {
  id: number;
  reference: string;
  description: string;
  /** Format « 2026-12-02 ». */
  dateCreation: string;
  statut: StatutAffaire;
  departement: string | null;
}

/** Mêmes champs que AffaireResume.java. */
export interface Affaire extends AffaireBase {
  /** Prénom et nom des officiers chargés de l'affaire. */
  officiers: string[];
}

export const listerAffaires = () => api<Affaire[]>('/affaires');

/** Mêmes champs que OfficierResume.java. */
export interface OfficierAffaire {
  id: number;
  nom: string;
  grade: string;
}

/** Mêmes champs que AffaireDetail.java. */
export interface AffaireDetail extends AffaireBase {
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

export const affecterAffaire = (id: number, officierId: number) =>
  api<AffaireDetail>(`/affaires/${id}/officiers/${officierId}`, { method: 'PUT' });
