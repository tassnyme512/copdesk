import { createBrowserRouter } from 'react-router';
import { PageAccueil } from './PageAccueil';

/** Quelle adresse affiche quelle page. */
export const routes = createBrowserRouter([{ path: '/', element: <PageAccueil /> }]);
