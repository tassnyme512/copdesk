import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/shared/auth';
import type { RoleCompte } from '@/shared/constants/enums';
import logo from './logo.png';
import { MENUS } from './menus';
import './ui.css';

interface BarreNavigationProps {
  /** Pour la page /composants seulement : montrer le menu d'un autre rôle. */
  roleEssai?: RoleCompte;
  /**
   * Plus utiles : la barre lit elle-même la personne connectée et la déconnecte.
   * Gardées pour que les écrans écrits avant la connexion fonctionnent sans changement.
   */
  role?: RoleCompte;
  nom?: string;
  onDeconnexion?: () => void;
}

const LANGUES = [
  { code: 'fr', texte: 'FR', nom: 'Français' },
  { code: 'ar', texte: 'AR', nom: 'العربية' },
];

/** « Samia Ben Youssef » donne « SY » : première lettre du premier et du dernier mot. */
function initiales(nom: string) {
  const mots = nom.trim().split(/\s+/);
  return (mots.length > 1 ? [mots[0], mots[mots.length - 1]] : mots).map((mot) => mot.charAt(0).toUpperCase()).join('');
}

/** Barre du haut, comme sur la maquette : logo, menu selon le rôle, FR / AR, utilisateur et déconnexion. */
export function BarreNavigation({ roleEssai }: BarreNavigationProps) {
  const { t, i18n } = useTranslation();
  const { utilisateur, deconnecter } = useAuth();

  if (!utilisateur) return null;
  const role = roleEssai ?? utilisateur.role;
  const nom = `${utilisateur.prenom} ${utilisateur.nom}`;

  const seDeconnecter = async () => {
    try {
      await deconnecter();
    } finally {
      // Rechargement complet : la personne suivante ne retrouve ni la page ni les données de la précédente.
      window.location.replace('/connexion');
    }
  };

  return (
    <header className="barre">
      <span className="barre__marque">
        <img className="barre__logo" src={logo} alt="" />
        Copdesk
      </span>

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
        <div className="barre__langues" role="group" aria-label={t('commun.langue')}>
          {LANGUES.map(({ code, texte, nom: nomLangue }) => (
            <button
              key={code}
              type="button"
              className="barre__langue"
              lang={code}
              title={nomLangue}
              aria-pressed={i18n.resolvedLanguage === code}
              onClick={() => void i18n.changeLanguage(code)}
            >
              {texte}
            </button>
          ))}
        </div>

        <div className="barre__utilisateur">
          <span className="barre__identite">
            <span className="barre__nom">{nom}</span>
            <span className="barre__role">{t(`roles.${role}`)}</span>
          </span>
          <span className="barre__avatar" aria-hidden="true">
            {initiales(nom)}
          </span>
        </div>

        <button
          type="button"
          className="barre__deconnexion"
          title={t('commun.deconnexion')}
          aria-label={t('commun.deconnexion')}
          onClick={() => void seDeconnecter()}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </header>
  );
}
