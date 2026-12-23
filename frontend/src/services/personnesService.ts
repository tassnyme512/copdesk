import { api } from './api';

export interface Personne {
  id: number;
  nom: string;
  prenom: string;
  cin: string | null;
  telephone: string | null;
  adresse: string | null;
}

export const listerPersonnes = () => api<Personne[]>('/personnes');