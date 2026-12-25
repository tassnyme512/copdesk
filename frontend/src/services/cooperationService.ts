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

/** Une option de liste : un commissariat ou une affaire (Choix.java). */
export interface Choix {
  id: number;
  libelle: string;
}

export interface NouvelleDemande {
  commissariatDestinataireId: number;
  affaireId: number;
  motif: string;
}

export interface DepartementDuCommissariat {
  id: number;
  nom: string;
  commissariatId: number;
}

/*
 * commissariatId = le commissariat de l'utilisateur. Il disparaîtra des appels
 * quand la connexion (1.6) permettra au serveur de le connaître seul.
 */
const avec = (commissariatId: number) => `commissariatId=${commissariatId}`;
const json = (methode: string, corps: unknown): RequestInit => ({ method: methode, body: JSON.stringify(corps) });

export const listerDemandes = (commissariatId: number) =>
  api<Demande[]>(`/cooperations?${avec(commissariatId)}`);

export const listerCommissariats = () => api<Choix[]>('/cooperations/commissariats');

export const listerAffairesDuCommissariat = (commissariatId: number) =>
  api<Choix[]>(`/cooperations/affaires?${avec(commissariatId)}`);

export const envoyerDemande = (commissariatId: number, demande: NouvelleDemande) =>
  api<Demande>(`/cooperations?${avec(commissariatId)}`, json('POST', demande));

export const repondreDemande = (commissariatId: number, id: number, accepter: boolean, motifRefus?: string) =>
  api<Demande>(`/cooperations/${id}/reponse?${avec(commissariatId)}`, json('PUT', { accepter, motifRefus }));

export const choisirDepartements = (commissariatId: number, id: number, departementIds: number[]) =>
  api<Demande>(`/cooperations/${id}/departements?${avec(commissariatId)}`, json('PUT', { departementIds }));

export const listerDepartementsDuCommissariat = async (commissariatId: number) =>
  (await api<DepartementDuCommissariat[]>('/departements')).filter((d) => d.commissariatId === commissariatId);
