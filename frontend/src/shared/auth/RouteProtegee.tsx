import { Navigate, Outlet, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';

/**
 * Entoure toutes les pages sauf la connexion (voir app/routes.tsx).
 * Sans connexion, renvoie vers /connexion, en retenant la page demandée.
 */
export function RouteProtegee() {
  const { utilisateur, chargement } = useAuth();
  const { t } = useTranslation();
  const lieu = useLocation();

  if (chargement) return <p role="status">{t('connexion.verification')}</p>;
  if (!utilisateur) return <Navigate to="/connexion" replace state={{ depuis: lieu.pathname }} />;
  return <Outlet />;
}
