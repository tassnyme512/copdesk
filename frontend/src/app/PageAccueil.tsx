import { Navigate } from 'react-router';
import { useAuth } from '@/shared/auth';
import { ACCUEILS } from '@/shared/auth/accueils';

/** L'adresse « / » ouvre la page d'accueil du rôle. */
export function PageAccueil() {
  const { utilisateur } = useAuth();
  return utilisateur ? <Navigate to={ACCUEILS[utilisateur.role]} replace /> : null;
}
