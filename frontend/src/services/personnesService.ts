import { api } from './api';

export interface Personne {
  id: number;
  nom: string;
  prenom: string;
  cin: string | null;
  telephone: string | null;
  adresse: string | null;
  dateNaissance?: string | null;
  nationalite?: string | null;
  email?: string | null;
  observations?: string | null;
  actif?: boolean;
}

export interface DonneesPersonne {
  nom: string;
  prenom: string;
  cin: string;
  telephone: string;
  adresse: string;
  dateNaissance?: string | null;
  nationalite?: string;
  email?: string;
  observations?: string;
  actif?: boolean;
}

export type NouvellePersonne = DonneesPersonne;

export interface AffaireLieeApi {
  reference: string;
  description: string;
  statut: string;
  role: string;
}

export const listerPersonnes = () => api<Personne[]>('/personnes');

/** Sans terme, renvoie toutes les personnes. Sinon, cherche dans le nom ou le prénom. */
export const rechercherPersonnes = (terme: string) => {
  const q = terme.trim();
  return api<Personne[]>(q ? `/personnes?recherche=${encodeURIComponent(q)}` : '/personnes');
};

export const trouverPersonne = (id: number) => api<Personne>(`/personnes/${id}`);

export const affairesDePersonne = (id: number) =>
  api<AffaireLieeApi[]>(`/personnes/${id}/affaires`);

export const creerPersonne = (donnees: DonneesPersonne) =>
  api<Personne>('/personnes', {
    method: 'POST',
    body: JSON.stringify(donnees),
  });

export const modifierPersonne = (id: number, donnees: DonneesPersonne) =>
  api<Personne>(`/personnes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(donnees),
  });

export const lierPersonneAAffaire = (affaireId: number, personneId: number, role: string) =>
  api<number>(`/affaires/${affaireId}/personnes`, {
    method: 'POST',
    body: JSON.stringify({ personneId, role, remarque: null }),
  });