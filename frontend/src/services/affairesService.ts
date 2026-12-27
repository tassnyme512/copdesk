import type { StatutAffaire, TypeProcedure } from '@/shared/constants/enums';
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

export interface Membre {
  id: number;
  nom: string;
  role: string;
}

/** Mêmes champs que AffaireDetail.java. */
export interface DetailAffaire {
  affaire: Affaire;
  officiers: Membre[];
  equipe: Membre[];
  procedures: { id: number; type: TypeProcedure; description: string; date: string; officier: string | null; personne: string | null }[];
  personnes: (Membre & { date: string; remarque: string | null })[];
  peutAffecter: boolean;
  peutTraiter: boolean;
  peutArchiver: boolean;
}

const json = (method: string, corps?: unknown): RequestInit => ({ method, body: corps ? JSON.stringify(corps) : undefined });

export const listerAffaires = () => api<Affaire[]>('/affaires');
export const lireAffaire = (id: number) => api<DetailAffaire>(`/affaires/${id}`);
export const creerAffaire = (description: string) => api<Affaire>('/affaires', json('POST', { description }));
export const affecterOfficiers = (id: number, officierIds: number[]) =>
  api<void>(`/affaires/${id}/officiers`, json('PUT', { officierIds }));
export const ajouterProcedure = (id: number, type: TypeProcedure, description: string, personneId: number | null) =>
  api<void>(`/affaires/${id}/procedures`, json('POST', { type, description, personneId }));
export const cloturerAffaire = (id: number) => api<void>(`/affaires/${id}/cloture`, json('PUT'));
export const archiverAffaire = (id: number) => api<void>(`/affaires/${id}/archive`, json('PUT'));
export const lierPersonne = (affaireId: number, personneId: number, role: string, remarque: string) =>
  api<number>(`/affaires/${affaireId}/personnes`, json('POST', { personneId, role, remarque }));
export const suivreOfficiers = () => api<{ officierId: number; officier: string; affaires: Affaire[] }[]>('/affaires/suivi');
