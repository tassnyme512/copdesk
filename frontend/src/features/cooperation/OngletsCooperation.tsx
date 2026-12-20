import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import './cooperation.css';

/** Onglets pour passer des demandes reçues aux demandes envoyées. */
export function OngletsCooperation() {
  const { t } = useTranslation();
  const classe = ({ isActive }: { isActive: boolean }) =>
    `cooperation__onglet${isActive ? ' actif' : ''}`;

  return (
    <nav className="cooperation__onglets" aria-label={t('cooperation.onglets')}>
      <NavLink to="/cooperation/recues" className={classe}>
        {t('cooperation.recues.titre')}
      </NavLink>
      <NavLink to="/cooperation/envoyees" className={classe}>
        {t('cooperation.envoyees.titre')}
      </NavLink>
    </nav>
  );
}
