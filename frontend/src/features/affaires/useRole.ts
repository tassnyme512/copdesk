import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import type { RoleCompte } from '@/shared/constants/enums';

/**
 * Le rôle de l'utilisateur connecté, ou null tant qu'on ne le connaît pas.
 * À remplacer par shared/auth quand la connexion (tâche 1.6) sera fusionnée.
 */
export function useRole() {
  const [role, setRole] = useState<RoleCompte | null>(null);

  useEffect(() => {
    api<{ role: RoleCompte }>('/auth/moi')
      .then((moi) => setRole(moi.role))
      .catch(() => setRole(null));
  }, []);

  return role;
}
