import { api } from './api';

export interface SaisiePersonne {
  nom: string;
  prenom: string;
  cin: string;
  telephone: string;
  adresse: string;
  type: 'PHYSIQUE' | 'MORALE';
  dateNaissance: string | null;
  nationalite: string;
  email: string;
  observations: string;
  /** Faux pour une personne archivée (reprise de la PR #41). */
  actif: boolean;
}

export type Personne = {
  id: number;
  /** Vrai quand le grade de la personne connectée ne permet pas de voir CIN, téléphone, adresse et date de naissance. */
  masquee?: boolean;
} & {
  [C in keyof SaisiePersonne]: C extends 'nom' | 'prenom' | 'type' | 'actif' ? SaisiePersonne[C] : string | null;
};

export const listerPersonnes = () => api<Personne[]>('/personnes');
export const lirePersonne = (id: number) => api<Personne>(`/personnes/${id}`);
export const affairesDePersonne = (id: number) =>
  api<{ reference: string; description: string; statut: string; role: string }[]>(`/personnes/${id}/affaires`);
export const creerPersonne = (d: SaisiePersonne) => api<Personne>('/personnes', { method: 'POST', body: JSON.stringify(d) });
export const modifierPersonne = (id: number, d: SaisiePersonne) =>
  api<Personne>(`/personnes/${id}`, { method: 'PUT', body: JSON.stringify(d) });
