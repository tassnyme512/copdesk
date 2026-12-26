import type { StatutDemande } from '@/shared/constants/enums';
import { api } from './api';

/** Mêmes champs que DemandeResume.java. */
export interface Demande {
  id: number;
  /** Par exemple « COOP-2026-0007 ». */
  reference: string;
  /** Vu depuis le commissariat qui regarde. */
  sens: 'ENVOYEE' | 'RECUE';
  /** L'autre commissariat. */
  commissariat: string;
  affaire: string;
  motif: string;
  motifRefus: string | null;
  /** Format « 2026-12-03 ». */
  dateDemande: string;
  dateReponse: string | null;
  statut: StatutDemande;
  departements: string[];
}

/** Une option de liste : un commissariat, une affaire ou un département (Choix.java). */
export interface Choix {
  id: number;
  libelle: string;
}

export interface NouvelleDemande {
  commissariatDestinataireId: number;
  affaireId: number;
  motif: string;
}

const json = (methode: string, corps: unknown): RequestInit => ({ method: methode, body: JSON.stringify(corps) });

/* Le serveur sait quel chef est connecté : il ne renvoie que ce qui concerne son commissariat. */

export const listerDemandes = () => api<Demande[]>('/cooperations');

/** Les commissariats à contacter : tous, sauf le sien. */
export const listerAutresCommissariats = () => api<Choix[]>('/cooperations/commissariats');

/** Les affaires de son commissariat. */
export const listerAffairesDuCommissariat = () => api<Choix[]>('/cooperations/affaires');

/** Les départements de son commissariat. */
export const listerDepartementsDuCommissariat = () => api<Choix[]>('/cooperations/departements');

export const envoyerDemande = (demande: NouvelleDemande) => api<Demande>('/cooperations', json('POST', demande));

export const repondreDemande = (id: number, accepter: boolean, motifRefus?: string) =>
  api<Demande>(`/cooperations/${id}/reponse`, json('PUT', { accepter, motifRefus }));

export const choisirDepartements = (id: number, departementIds: number[]) =>
  api<Demande>(`/cooperations/${id}/departements`, json('PUT', { departementIds }));
