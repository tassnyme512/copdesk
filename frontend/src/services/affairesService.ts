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

/** Mêmes champs que PageAffaires.java : une page calculée par la base. */
export interface PageAffaires {
  affaires: Affaire[];
  /** Nombre d'affaires qui correspondent aux filtres, toutes pages confondues. */
  total: number;
  page: number;
  taille: number;
  /** Affaires visibles par statut, plus « TOUS », sans les filtres. */
  compteurs: Record<StatutAffaire | 'TOUS', number>;
  /** Départements présents dans les affaires visibles. */
  departements: string[];
}

export interface FiltresAffaires {
  page: number;
  taille: number;
  recherche: string;
  statut: StatutAffaire | '';
  departement: string;
}

export const pageAffaires = (f: FiltresAffaires) => {
  const parametres = new URLSearchParams({ page: String(f.page), taille: String(f.taille) });
  if (f.recherche.trim()) parametres.set('recherche', f.recherche.trim());
  if (f.statut) parametres.set('statut', f.statut);
  if (f.departement) parametres.set('departement', f.departement);
  return api<PageAffaires>(`/affaires/page?${parametres}`);
};

/** Mêmes champs que OfficierResume.java. */
export interface OfficierAffaire {
  id: number;
  nom: string;
  grade: string;
}

/** Une personne liée à l'affaire, avec son rôle. « nom » contient le prénom et le nom. */
export interface PersonneAffaire {
  id: number;
  nom: string;
  role: TypePersonne;
  date: string;
  remarque: string | null;
}

/** Mêmes champs que AffaireDetail.java. */
export interface AffaireDetail extends AffaireBase {
  createur: string;
  officiers: OfficierAffaire[];
  personnes: PersonneAffaire[];
  /** Ce que la personne connectée a le droit de faire : le serveur décide. */
  peutAffecter: boolean;
  peutTraiter: boolean;
  peutArchiver: boolean;
  /** Commissariat propriétaire de l'affaire. */
  commissariat: string | null;
  /** Vue grâce à une coopération acceptée : lecture seule. */
  partagee: boolean;
}

export const lireAffaire = (id: number) => api<AffaireDetail>(`/affaires/${id}`);

/** Le numéro de PV est donné par le serveur. */
export const creerAffaire = (description: string) =>
  api<AffaireDetail>('/affaires', { method: 'POST', body: JSON.stringify({ description }) });

export const affecterAffaire = (id: number, officierId: number) =>
  api<AffaireDetail>(`/affaires/${id}/officiers/${officierId}`, { method: 'PUT' });

export const retirerOfficier = (id: number, officierId: number) =>
  api<AffaireDetail>(`/affaires/${id}/officiers/${officierId}`, { method: 'DELETE' });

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

export const listerProcedures = (affaireId: number) => api<Procedure[]>(`/affaires/${affaireId}/procedures`);

export const cloturerAffaire = (id: number) => api<AffaireDetail>(`/affaires/${id}/cloture`, { method: 'POST' });

export const archiverAffaire = (id: number) => api<AffaireDetail>(`/affaires/${id}/archivage`, { method: 'POST' });

export const lierPersonne = (affaireId: number, personneId: number, role: TypePersonne, remarque: string) =>
  api<number>(`/affaires/${affaireId}/personnes`, {
    method: 'POST',
    body: JSON.stringify({ personneId, role, remarque }),
  });

/** Pour le chef : les affaires de chaque officier de son département. */
export const suivreOfficiers = () =>
  api<{ officierId: number; officier: string; affaires: Affaire[] }[]>('/affaires/suivi');
