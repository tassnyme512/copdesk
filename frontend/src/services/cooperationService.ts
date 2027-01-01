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
  affaireId: number;
  affaire: string;
  motif: string;
  motifRefus: string | null;
  /** Format « 2026-12-03 ». */
  dateDemande: string;
  dateReponse: string | null;
  statut: StatutDemande;
  departements: string[];
  /** Départements choisis par le destinataire : l'un d'eux reprend l'affaire lors d'un transfert. */
  departementsImpliques: Choix[];
  /** L'affaire est passée au commissariat destinataire. */
  transferee: boolean;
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
}

/* Le serveur connaît mon commissariat grâce à mon compte : le navigateur ne l'envoie jamais. */
const json = (methode: string, corps: unknown): RequestInit => ({ method: methode, body: JSON.stringify(corps) });

export const listerDemandes = () => api<Demande[]>('/cooperations');
export const listerCommissariats = () => api<Choix[]>('/cooperations/commissariats');
export const listerAffairesDuCommissariat = () => api<Choix[]>('/cooperations/affaires');
export const envoyerDemande = (demande: NouvelleDemande) => api<Demande>('/cooperations', json('POST', demande));
export const repondreDemande = (id: number, accepter: boolean, motifRefus?: string) =>
  api<Demande>(`/cooperations/${id}/reponse`, json('PUT', { accepter, motifRefus }));
export const choisirDepartements = (id: number, departementIds: number[]) =>
  api<Demande>(`/cooperations/${id}/departements`, json('PUT', { departementIds }));
export const transfererAffaire = (id: number, departementId: number) =>
  api<Demande>(`/cooperations/${id}/transfert`, json('POST', { departementId }));
export const listerDepartementsDuCommissariat = async () =>
  (await api<{ id: number; libelle: string }[]>('/cooperations/departements')).map((d) => ({ id: d.id, nom: d.libelle }));
