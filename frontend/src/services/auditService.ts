import { api } from './api';

/** Mêmes champs que AuditLigne.java. */
export interface LigneAudit {
  id: number;
  dateAction: string;
  action: string;
  details: string | null;
  ip: string | null;
  /** null pour une connexion refusée : personne n'était connecté. */
  auteur: string | null;
  matricule: string | null;
}

export interface PageAudit {
  lignes: LigneAudit[];
  total: number;
}

/** GET /api/audits (tâche 1.13), réservé à l'administrateur. Les plus récentes en premier. */
export const lireJournal = (page = 0, taille = 200) => api<PageAudit>(`/audits?page=${page}&taille=${taille}`);
