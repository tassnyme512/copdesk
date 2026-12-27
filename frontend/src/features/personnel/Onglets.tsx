import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { useAuth } from '@/shared/auth';

/** Les trois vues du personnel. Seul l'administrateur voit les employés et les grades. */
export function Onglets() {
  const { t } = useTranslation();
  const admin = useAuth().utilisateur?.role === 'ADMINISTRATEUR';
  const liens = admin ? (['employes', 'departements', 'grades'] as const) : (['departements'] as const);
  return (
    <nav className="barre-onglets">
      {liens.map((l) => (
        <NavLink key={l} to={`/${l}`} className={({ isActive }) => isActive ? 'bouton onglet onglet--actif' : 'bouton onglet bouton--secondaire'}>
          {t(`staff.${l}`)}
        </NavLink>
      ))}
    </nav>
  );
}
