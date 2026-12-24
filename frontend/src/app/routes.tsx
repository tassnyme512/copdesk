import { createBrowserRouter } from 'react-router';
import { PageAffaires } from '@/features/affaires/PageAffaires';
import { PageDemandesEnvoyees } from '@/features/cooperation/PageDemandesEnvoyees';
import { PageDemandesRecues } from '@/features/cooperation/PageDemandesRecues';
import { PageAccueil } from './PageAccueil';
import { PageComposants } from './PageComposants';
import Departements from '@/features/personnel/Departements';
import { PagePersonnes } from '@/features/personnes/PagePersonnes';
import { PageFichePersonne } from '@/features/personnes/PageFichePersonne';
import { PageModifierPersonne } from '@/features/personnes/PageModifierPersonne';
/** Quelle adresse affiche quelle page. */
export const routes = createBrowserRouter([
  { path: '/', element: <PageAccueil /> },
  { path: '/composants', element: <PageComposants /> },
  { path: '/affaires', element: <PageAffaires /> },
  { path: '/cooperation/recues', element: <PageDemandesRecues /> },
  { path: '/cooperation/envoyees', element: <PageDemandesEnvoyees /> },
  { path: '/departements', element: <Departements /> },
  { path: '/personnes', element: <PagePersonnes /> },
  { path: '/personnes/:id', element: <PageFichePersonne /> },
  { path: '/personnes/:id/modifier', element: <PageModifierPersonne /> },
]);