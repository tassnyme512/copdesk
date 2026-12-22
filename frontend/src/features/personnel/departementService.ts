export interface Departement {
  id: number;
  nom: string;
  description: string | null;
}

const API_URL = 'http://localhost:8081/api/departements';

// Récupérer tous les départements depuis le backend
export async function getDepartements(): Promise<Departement[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Erreur lors du chargement des départements');
  }

  return await response.json();
}
