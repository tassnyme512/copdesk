import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import './cooperation.css';

const PAGES = ['recues', 'envoyees'] as const;

interface OngletsCooperationProps {
  /** Nombre de demandes de la page ouverte. */
  nombre: number;
}

/** Onglets pour passer des demandes reçues aux demandes envoyées. */
export function OngletsCooperation({ nombre }: OngletsCooperationProps) {
  const { t } = useTranslation();

  return (
    <nav className="cooperation__onglets" aria-label={t('cooperation.onglets')}>
      {PAGES.map((page) => (
        <NavLink key={page} to={`/cooperation/${page}`} className="cooperation__onglet">
          {({ isActive }) => t(`cooperation.${page}.titre`) + (isActive ? ` (${nombre})` : '')}
        </NavLink>
      ))}
    </nav>
  );
}
