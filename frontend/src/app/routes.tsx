import { Navigate, createBrowserRouter } from 'react-router';
import { PageAudit } from '@/features/audit/PageAudit';
import { PageConnexion } from '@/features/auth/PageConnexion';
import { PageComptes } from '@/features/comptes/PageComptes';
import { PageModifierCompte } from '@/features/comptes/PageModifierCompte';
import { PageNouveauCompte } from '@/features/comptes/PageNouveauCompte';
import { PageProfil } from '@/features/comptes/PageProfil';
import { RouteProtegee } from '@/shared/auth';
import { PageAffaires } from '@/features/affaires/PageAffaires';
import { PageDemandesEnvoyees } from '@/features/cooperation/PageDemandesEnvoyees';
import { PageDemandesRecues } from '@/features/cooperation/PageDemandesRecues';
import { PageAccueil } from './PageAccueil';
import { PageComposants } from './PageComposants';
import { DepartementAdmin } from '@/features/personnel/departement-admin/DepartementAdmin';
import { DepartementDetail } from '@/features/personnel/DepartementDetail';
import { DepartementMembres } from '@/features/personnel/DepartementMembres';
import { EquipeDepartement } from '@/features/personnel/EquipeDepartement';
import { EmployeDetail } from '@/features/personnel/EmployeDetail';
import { EmployeFormulaire } from '@/features/personnel/EmployeFormulaire';
import { PersonnelFr } from '@/features/personnel/Employes';
import { GestionGrades } from '@/features/personnel/GestionGrades';
import { PagePersonnes } from '@/features/personnes/PagePersonnes';
import { PageFichePersonne } from '@/features/personnes/PageFichePersonne';
import { PageModifierPersonne } from '@/features/personnes/PageModifierPersonne';
import { PageNouvellePersonne } from '@/features/personnes/PageNouvellePersonne';
import { PageTableauBord } from '@/features/admin/PageTableauBord';
import { PageRechercheAvancee } from '@/features/admin/PageRechercheAvancee';
import { GardeRole } from '@/features/admin/GardeRole';
/**
 * Quelle adresse affiche quelle page.
 * Tâche 1.6 : toutes les pages sont dans RouteProtegee, sauf /connexion.
 */
export const routes = createBrowserRouter([
  { path: '/connexion', element: <PageConnexion /> },
  {
    element: <RouteProtegee />,
    children: [
      { path: '/', element: <PageAccueil /> },
      { path: '/composants', element: <PageComposants /> },
      { path: '/affaires', element: <PageAffaires /> },
      { path: '/cooperation/recues', element: <PageDemandesRecues /> },
      { path: '/cooperation/envoyees', element: <PageDemandesEnvoyees /> },
      { path: '/departements', element: <DepartementAdmin /> },
      { path: '/departements/:id/modifier', element: <DepartementDetail /> },
      { path: '/departements/:id', element: <DepartementDetail /> },
      { path: '/departements/:id/membres', element: <DepartementMembres /> },
      { path: '/departements/:id/equipe', element: <EquipeDepartement /> },
      { path: '/employes/nouveau', element: <EmployeFormulaire /> },
      { path: '/employes/:id/modifier', element: <EmployeFormulaire /> },
      { path: '/employes/:id', element: <EmployeDetail /> },
      { path: '/employes', element: <PersonnelFr /> },
      { path: '/grades', element: <GestionGrades /> },
      { path: '/personnes', element: <PagePersonnes /> },
      { path: '/personnes/nouveau', element: <PageNouvellePersonne /> },
      { path: '/personnes/:id', element: <PageFichePersonne /> },
      { path: '/personnes/:id/modifier', element: <PageModifierPersonne /> },
      { path: '/comptes', element: <PageComptes /> },
      { path: '/comptes/nouveau', element: <PageNouveauCompte /> },
      { path: '/comptes/:id', element: <PageModifierCompte /> },
      { path: '/profil', element: <PageProfil /> },
      { path: '/audit', element: <PageAudit /> },
      { path: '/statistiques', element: <GardeRole roles={['ADMINISTRATEUR']}><PageTableauBord /></GardeRole> },
      { path: '/recherche-avancee', element: <GardeRole roles={['ADMINISTRATEUR']}><PageRechercheAvancee /></GardeRole> },
      { path: '/recherche', element: <Navigate to="/personnes" replace /> },
    ],
  },
]);
