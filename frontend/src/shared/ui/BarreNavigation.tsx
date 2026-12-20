import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { RoleCompte } from '@/shared/constants/enums';
import { Bouton } from './Bouton';
import { MENUS } from './menus';
import './ui.css';

interface BarreNavigationProps {
  role: RoleCompte;
  /** Appelé par le bouton « Déconnexion » (POST /api/auth/deconnexion, tâche 1.4). */
  onDeconnexion: () => void;
}

/** Barre du haut : menu selon le rôle, bouton FR / AR et déconnexion. */
export function BarreNavigation({ role, onDeconnexion }: BarreNavigationProps) {
  const { t, i18n } = useTranslation();
  const enArabe = i18n.resolvedLanguage === 'ar';

  return (
    <header className="barre">
      <strong className="barre__marque">CopDesk</strong>
      <nav aria-label={t('commun.navigationPrincipale')} className="barre__nav">
        <ul className="barre__menu">
          {MENUS[role].map(({ cle, chemin }) => (
            <li key={cle}>
              <NavLink to={chemin} className={({ isActive }) => `barre__lien ${isActive ? 'actif' : ''}`.trim()}>
                {t(`menu.${cle}`)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="barre__outils">
        <span className="barre__role">{t(`roles.${role}`)}</span>
        <Bouton
          variante="secondaire"
          title={t('commun.langue')}
          lang={enArabe ? 'fr' : 'ar'}
          onClick={() => void i18n.changeLanguage(enArabe ? 'fr' : 'ar')}
        >
          {enArabe ? 'FR' : 'AR'}
        </Bouton>
        <Bouton variante="secondaire" onClick={onDeconnexion}>
          {t('commun.deconnexion')}
        </Bouton>
      </div>
    </header>
  );
}
