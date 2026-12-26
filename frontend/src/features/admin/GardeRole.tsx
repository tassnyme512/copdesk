import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import type { RoleCompte } from '@/shared/constants/enums';
import { useAuth } from '@/shared/auth';

export function GardeRole({ roles, children }: { roles: RoleCompte[]; children: ReactNode }) {
  const { utilisateur } = useAuth();

  if (!utilisateur || !roles.includes(utilisateur.role)) {
    return <Navigate to="/personnes" replace />;
  }
  return <>{children}</>;
}