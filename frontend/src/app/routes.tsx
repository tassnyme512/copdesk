import { createBrowserRouter } from 'react-router';
import { PageDemandesEnvoyees } from '@/features/cooperation/PageDemandesEnvoyees';
import { PageDemandesRecues } from '@/features/cooperation/PageDemandesRecues';
import { PageAccueil } from './PageAccueil';
import { PageComposants } from './PageComposants';

/** Quelle adresse affiche quelle page. */
export const routes = createBrowserRouter([
  { path: '/', element: <PageAccueil /> },
  { path: '/composants', element: <PageComposants /> },
  { path: '/cooperation/recues', element: <PageDemandesRecues /> },
  { path: '/cooperation/envoyees', element: <PageDemandesEnvoyees /> },
]);
