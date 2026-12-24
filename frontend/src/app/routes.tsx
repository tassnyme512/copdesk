import { createBrowserRouter } from 'react-router';
import { PageAffaires } from '@/features/affaires/PageAffaires';
import { PageDemandesEnvoyees } from '@/features/cooperation/PageDemandesEnvoyees';
import { PageDemandesRecues } from '@/features/cooperation/PageDemandesRecues';
import { PageAccueil } from './PageAccueil';
import { PageComposants } from './PageComposants';
import Departements from '@/features/personnel/Departements';
import { PagePersonnes } from '@/features/personnes/PagePersonnes';
import { PageTableauBord } from '@/features/admin/PageTableauBord';
import { PageRechercheAvancee } from '@/features/admin/PageRechercheAvancee';
/** Quelle adresse affiche quelle page. */
export const routes = createBrowserRouter([
  { path: '/', element: <PageAccueil /> },
  { path: '/composants', element: <PageComposants /> },
  { path: '/affaires', element: <PageAffaires /> },
  { path: '/cooperation/recues', element: <PageDemandesRecues /> },
  { path: '/cooperation/envoyees', element: <PageDemandesEnvoyees /> },
  { path: '/departements', element: <Departements /> },
  { path: '/personnes', element: <PagePersonnes /> },
  { path: '/statistiques', element: <PageTableauBord /> },
  { path: '/recherche', element: <PageRechercheAvancee /> },
]);
