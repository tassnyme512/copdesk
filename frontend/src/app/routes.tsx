import { createBrowserRouter } from 'react-router';
import { PageAudit } from '@/features/audit/PageAudit';
import { PageConnexion } from '@/features/auth/PageConnexion';
import { PageComptes } from '@/features/comptes/PageComptes';
import { PageModifierCompte } from '@/features/comptes/PageModifierCompte';
import { PageNouveauCompte } from '@/features/comptes/PageNouveauCompte';
import { PageProfil } from '@/features/comptes/PageProfil';
import { RouteProtegee, RouteRole } from '@/shared/auth';
import { PageFormulairePersonne } from '@/features/personnes/PageFormulairePersonne';
import { PageAccueilRole } from '@/features/accueil/PageAccueilRole';
import { PageRecherche } from '@/features/recherche/PageRecherche';
import { DepartementAdmin, DepartementDetail, EquipeDepartement } from '@/features/personnel/PagesDepartements';
import { EmployeDetail, EmployeFormulaire, GestionGrades, PersonnelFr } from '@/features/personnel/PagesEmployes';
import { PageCommissariat } from '@/features/commissariat/PageCommissariat';
import { PageMonEquipe } from '@/features/personnel/PageMonEquipe';
import { PageAffaires } from '@/features/affaires/PageAffaires';
import { PageAffecterAffaire } from '@/features/affaires/PageAffecterAffaire';
import { PageDetailAffaire } from '@/features/affaires/PageDetailAffaire';
import { PageNouvelleAffaire } from '@/features/affaires/PageNouvelleAffaire';
import { PageProcedure } from '@/features/affaires/PageProcedure';
import { PageDemandesEnvoyees } from '@/features/cooperation/PageDemandesEnvoyees';
import { PageDemandesRecues } from '@/features/cooperation/PageDemandesRecues';
import { PageAccueil } from './PageAccueil';
import { PageComposants } from './PageComposants';
import { PagePersonnes } from '@/features/personnes/PagePersonnes';
import { PageFichePersonne } from '@/features/personnes/PageFichePersonne';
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
      { path: '/accueil', element: <PageAccueilRole /> },
      { path: '/statistiques', element: <PageAccueil /> },
      { path: '/composants', element: <PageComposants /> },
      { path: '/profil', element: <PageProfil /> },
      { path: '/affaires', element: <PageAffaires /> },
      { path: '/affaires/:id', element: <PageDetailAffaire /> },
      {
        element: <RouteRole roles={['OFFICIER']} />,
        children: [
          { path: '/affaires/:id/plainte', element: <PageProcedure type="PLAINTE" /> },
          { path: '/affaires/:id/enquete', element: <PageProcedure type="ENQUETE" /> },
          { path: '/affaires/:id/arrestation', element: <PageProcedure type="ARRESTATION" /> },
        ],
      },
      {
        element: <RouteRole roles={['CHEF_COMMISSARIAT']} />,
        children: [
          { path: '/cooperation/recues', element: <PageDemandesRecues /> },
          { path: '/cooperation/envoyees', element: <PageDemandesEnvoyees /> },
        ],
      },
      {
        element: <RouteRole roles={['OFFICIER', 'CHEF_DEPARTEMENT']} />,
        children: [
          { path: '/personnes', element: <PagePersonnes /> },
          { path: '/personnes/nouveau', element: <PageFormulairePersonne /> },
          { path: '/personnes/:id/modifier', element: <PageFormulairePersonne /> },
        ],
      },
      {
        // Recherche et fiche d'une personne en lecture : tous les rôles
        element: <RouteRole roles={['OFFICIER', 'CHEF_DEPARTEMENT', 'CHEF_COMMISSARIAT', 'ADMINISTRATEUR']} />,
        children: [
          { path: '/recherche', element: <PageRecherche /> },
          { path: '/personnes/:id', element: <PageFichePersonne /> },
        ],
      },
      {
        element: <RouteRole roles={['CHEF_DEPARTEMENT']} />,
        children: [
          { path: '/affaires/nouvelle', element: <PageNouvelleAffaire /> },
          { path: '/affaires/:id/affecter', element: <PageAffecterAffaire /> },
          { path: '/equipe', element: <PageMonEquipe /> },
        ],
      },
      {
        element: <RouteRole roles={['ADMINISTRATEUR', 'CHEF_COMMISSARIAT']} />,
        children: [
          { path: '/commissariat', element: <PageCommissariat /> },
          { path: '/departements', element: <DepartementAdmin /> },
          { path: '/departements/:id', element: <DepartementDetail /> },
          { path: '/departements/:id/equipe', element: <EquipeDepartement /> },
          { path: '/employes', element: <PersonnelFr /> },
          { path: '/employes/:id', element: <EmployeDetail /> },
        ],
      },
      {
        element: <RouteRole roles={['ADMINISTRATEUR']} />,
        children: [
          { path: '/departements/:id/modifier', element: <DepartementDetail /> },
          { path: '/departements/:id/membres', element: <DepartementDetail /> },
          { path: '/employes/nouveau', element: <EmployeFormulaire /> },
          { path: '/employes/:id/modifier', element: <EmployeFormulaire /> },
          { path: '/grades', element: <GestionGrades /> },
          { path: '/comptes', element: <PageComptes /> },
          { path: '/comptes/nouveau', element: <PageNouveauCompte /> },
          { path: '/comptes/:id', element: <PageModifierCompte /> },
          { path: '/audit', element: <PageAudit /> },
        ],
      },
    ],
  },
]);
