import { api } from './api';

export const verifierServeur = () => api<{ statut: string }>('/sante');
