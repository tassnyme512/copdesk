import type { RoleCompte } from '@/shared/constants/enums';

/**
 * La page qui s'ouvre juste après la connexion, selon le rôle (tâche 1.6).
 * Si un lot fait un vrai écran d'accueil pour un rôle, il change seulement cette ligne.
 */
export const ACCUEILS: Record<RoleCompte, string> = {
  ADMINISTRATEUR: '/accueil',
  CHEF_COMMISSARIAT: '/accueil',
  CHEF_DEPARTEMENT: '/accueil',
  OFFICIER: '/accueil',
};
