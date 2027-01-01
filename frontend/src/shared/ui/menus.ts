import type { RoleCompte } from '@/shared/constants/enums';

export interface EntreeMenu {
  /** Clé du texte dans fr.json et ar.json, sous « menu ». */
  cle: string;
  chemin: string;
}

/** Le menu change selon le rôle. Les chemins sont ceux des écrans des autres lots. */
export const MENUS: Record<RoleCompte, EntreeMenu[]> = {
  OFFICIER: [
    { cle: 'accueil', chemin: '/accueil' },
    { cle: 'mesAffaires', chemin: '/affaires' },
    { cle: 'personnes', chemin: '/personnes' },
    { cle: 'recherche', chemin: '/recherche' },
    { cle: 'profil', chemin: '/profil' },
  ],
  CHEF_DEPARTEMENT: [
    { cle: 'accueil', chemin: '/accueil' },
    { cle: 'affaires', chemin: '/affaires' },
    { cle: 'equipe', chemin: '/equipe' },
    { cle: 'personnes', chemin: '/personnes' },
    { cle: 'recherche', chemin: '/recherche' },
    { cle: 'profil', chemin: '/profil' },
  ],
  CHEF_COMMISSARIAT: [
    { cle: 'accueil', chemin: '/accueil' },
    { cle: 'affaires', chemin: '/affaires' },
    { cle: 'commissariat', chemin: '/commissariat' },
    { cle: 'departements', chemin: '/departements' },
    { cle: 'cooperation', chemin: '/cooperation/recues' },
    { cle: 'recherche', chemin: '/recherche' },
    { cle: 'profil', chemin: '/profil' },
  ],
  ADMINISTRATEUR: [
    { cle: 'accueil', chemin: '/accueil' },
    { cle: 'comptes', chemin: '/comptes' },
    { cle: 'commissariat', chemin: '/commissariat' },
    { cle: 'personnel', chemin: '/employes' },
    { cle: 'departements', chemin: '/departements' },
    { cle: 'affaires', chemin: '/affaires' },
    { cle: 'recherche', chemin: '/recherche' },
    { cle: 'audit', chemin: '/audit' },
    { cle: 'profil', chemin: '/profil' },
  ],
};
