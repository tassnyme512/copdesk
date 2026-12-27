import { Navigate, Outlet } from 'react-router';
import type { RoleCompte } from '@/shared/constants/enums';
import { ACCUEILS } from './accueils';
import { useAuth } from './AuthContext';

/** Renvoie à son accueil la personne dont le rôle n'ouvre pas ces pages. Le backend vérifie aussi. */
export function RouteRole({ roles }: { roles: RoleCompte[] }) {
  const { utilisateur } = useAuth();
  if (!utilisateur) return null;
  return roles.includes(utilisateur.role) ? <Outlet /> : <Navigate to={ACCUEILS[utilisateur.role]} replace />;
}
