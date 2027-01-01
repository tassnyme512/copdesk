import type { RoleCompte } from '@/shared/constants/enums';
import { api, enregistrerJeton, oublierJeton } from './api';

/** Mêmes champs que UtilisateurConnecte.java. Jamais de mot de passe. */
export interface Utilisateur {
  login: string;
  nom: string;
  prenom: string;
  role: RoleCompte;
  langue: 'fr' | 'ar';
}

/** Mêmes champs que ReponseConnexion.java : le jeton JWT et la personne connectée. */
interface ReponseConnexion {
  jeton: string;
  type: 'Bearer';
  utilisateur: Utilisateur;
}

/** POST /api/auth/connexion (tâche 1.3) : garde le jeton. Un mauvais mot de passe lance ErreurApi(401). */
export async function seConnecter(login: string, motDePasse: string): Promise<Utilisateur> {
  const reponse = await api<ReponseConnexion>('/auth/connexion', {
    method: 'POST',
    body: JSON.stringify({ login, motDePasse }),
  });
  enregistrerJeton(reponse.jeton);
  return reponse.utilisateur;
}

/** GET /api/auth/moi (tâche 1.4). Sans connexion : ErreurApi(401). */
export const lireUtilisateur = () => api<Utilisateur>('/auth/moi');

/** POST /api/auth/deconnexion (tâche 1.4) : note la déconnexion, puis oublie le jeton. */
export async function seDeconnecter(): Promise<void> {
  try {
    await api<void>('/auth/deconnexion', { method: 'POST' });
  } finally {
    oublierJeton();
  }
}
