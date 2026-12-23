import { api } from './api';

export interface Personne {
  id: number;
  nom: string;
  prenom: string;
  cin: string | null;
  telephone: string | null;
  adresse: string | null;
}

export interface NouvellePersonne {
  nom: string;
  prenom: string;
  cin: string;
  telephone: string;
  adresse: string;
}

export const listerPersonnes = () => api<Personne[]>('/personnes');

export const creerPersonne = (donnees: NouvellePersonne) =>
  api<Personne>('/personnes', {
    method: 'POST',
    body: JSON.stringify(donnees),
  });
  