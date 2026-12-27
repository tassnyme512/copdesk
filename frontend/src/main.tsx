import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { routes } from './app/routes';
import { FournisseurAuth } from '@/shared/auth';
import './i18n';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FournisseurAuth>
      <RouterProvider router={routes} />
    </FournisseurAuth>
  </StrictMode>,
);
