import { createBrowserRouter } from 'react-router';
import { PageAffaires } from '@/features/affaires/PageAffaires';
import { PageAffecterAffaire } from '@/features/affaires/PageAffecterAffaire';
import { PageDetailAffaire } from '@/features/affaires/PageDetailAffaire';
import { PageNouvelleAffaire } from '@/features/affaires/PageNouvelleAffaire';
import { PageProcedure } from '@/features/affaires/PageProcedure';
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
import { PageTableauBord } from '@/features/admin/PageTableauBord';
import { PageRechercheAvancee } from '@/features/admin/PageRechercheAvancee';
/** Quelle adresse affiche quelle page. */
export const routes = createBrowserRouter([
  { path: '/', element: <PageAccueil /> },
  { path: '/composants', element: <PageComposants /> },
  { path: '/affaires', element: <PageAffaires /> },
  { path: '/affaires/nouvelle', element: <PageNouvelleAffaire /> },
  { path: '/affaires/:id', element: <PageDetailAffaire /> },
  { path: '/affaires/:id/affecter', element: <PageAffecterAffaire /> },
  { path: '/affaires/:id/plainte', element: <PageProcedure type="PLAINTE" /> },
  { path: '/affaires/:id/enquete', element: <PageProcedure type="ENQUETE" /> },
  { path: '/affaires/:id/arrestation', element: <PageProcedure type="ARRESTATION" /> },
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
  { path: '/personnes/:id', element: <PageFichePersonne /> },
  { path: '/personnes/:id/modifier', element: <PageModifierPersonne /> },
  { path: '/statistiques', element: <PageTableauBord /> },
  { path: '/recherche', element: <PageRechercheAvancee /> },
]);
