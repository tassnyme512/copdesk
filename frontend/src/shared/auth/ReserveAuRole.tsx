import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import type { RoleCompte } from '@/shared/constants/enums';
import { ACCUEILS } from './accueils';
import { useAuth } from './AuthContext';

/**
 * Affiche la page seulement pour ce rôle. Les autres retournent à leur accueil.
 * C'est un confort : la vraie protection est @PreAuthorize, côté serveur.
 */
export function ReserveAuRole({ role, children }: { role: RoleCompte; children: ReactNode }) {
  const { utilisateur } = useAuth();

  if (!utilisateur) return null;
  if (utilisateur.role !== role) return <Navigate to={ACCUEILS[utilisateur.role]} replace />;
  return <>{children}</>;
}
