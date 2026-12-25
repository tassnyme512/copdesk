import type { StatutAffaire, TypePersonne, TypeProcedure } from '@/shared/constants/enums';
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

/** Mêmes champs que NouvelleProcedure.java. */
export interface NouvelleProcedure {
  type: TypeProcedure;
  description: string;
  personneId: number | null;
}

/** Mêmes champs que ProcedureResume.java. */
export interface Procedure {
  id: number;
  type: TypeProcedure;
  description: string;
  /** Format « 2026-12-02T09:15:00 ». */
  dateProcedure: string;
  officier: string;
  personne: string | null;
}

export const enregistrerProcedure = (affaireId: number, demande: NouvelleProcedure) =>
  api<Procedure>(`/affaires/${affaireId}/procedures`, { method: 'POST', body: JSON.stringify(demande) });

/** Mêmes champs que PersonneAffaire.java. */
export interface PersonneAffaire {
  id: number;
  nom: string;
  prenom: string;
  role: TypePersonne;
}

export const listerPersonnesAffaire = (affaireId: number) =>
  api<PersonneAffaire[]>(`/affaires/${affaireId}/procedures/personnes`);

export const listerProcedures = (affaireId: number) => api<Procedure[]>(`/affaires/${affaireId}/procedures`);

export const cloturerAffaire = (id: number) => api<AffaireDetail>(`/affaires/${id}/cloture`, { method: 'POST' });

export const archiverAffaire = (id: number) => api<AffaireDetail>(`/affaires/${id}/archivage`, { method: 'POST' });
