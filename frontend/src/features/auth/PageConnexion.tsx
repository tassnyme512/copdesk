import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ErreurApi } from '@/services/api';
import { ACCUEILS, useAuth } from '@/shared/auth';
import embleme from '@/shared/assets/embleme.png';
import { Bouton, Champ } from '@/shared/ui';
import './connexion.css';

/**
 * Tâche 1.5 : l'écran de connexion, d'après la maquette Figma « m1-login-fr ».
 * À gauche la présentation, à droite le formulaire (inversé en arabe).
 */
export function PageConnexion() {
  const { t, i18n } = useTranslation();
  const { utilisateur, connecter } = useAuth();
  const navigate = useNavigate();
  const lieu = useLocation();
  const [login, setLogin] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [aideOubli, setAideOubli] = useState(false);

  // Déjà connecté : pas besoin de revoir cet écran.
  if (utilisateur) return <Navigate to={ACCUEILS[utilisateur.role]} replace />;

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    if (!login.trim() || !motDePasse) {
      setErreur(t('connexion.champsVides'));
      return;
    }
    setEnvoi(true);
    setErreur('');
    try {
      const u = await connecter(login.trim(), motDePasse);
      // Tâche 1.6 : retourne à la page demandée, sinon à l'accueil du rôle.
      const depuis = (lieu.state as { depuis?: string } | null)?.depuis;
      // « / » est la page technique de la tâche 0.1 : dans ce cas, on va à l'accueil du rôle.
      const pageDemandee = depuis && depuis !== '/' && depuis !== '/connexion';
      navigate(pageDemandee ? depuis : ACCUEILS[u.role], { replace: true });
    } catch (err) {
      setErreur(t(err instanceof ErreurApi && err.statut === 401 ? 'connexion.erreur' : 'connexion.serveur'));
      setMotDePasse('');
    } finally {
      setEnvoi(false);
    }
  }

  const langue = i18n.resolvedLanguage === 'ar' ? 'ar' : 'fr';
  const atouts = ['atout1', 'atout2', 'atout3'] as const;

  return (
    <div className="connexion">
      <span className="connexion__lumiere" aria-hidden="true" />

      <header className="connexion__barre">
        <img className="connexion__embleme" src={embleme} alt="" width={43} height={68} />
        <span className="connexion__marque">Copdesk</span>
        <div className="connexion__langues" role="group" aria-label={t('connexion.langue')}>
          {(['fr', 'ar'] as const).map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              className="connexion__langue"
              aria-pressed={langue === l}
              onClick={() => void i18n.changeLanguage(l)}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="connexion__contenu">
        <section className="connexion__presentation">
          <span className="connexion__trait" aria-hidden="true" />
          <p className="connexion__ministere">{t('connexion.ministere')}</p>
          <p className="connexion__slogan">{t('connexion.slogan')}</p>
          <p className="connexion__plateforme">{t('connexion.plateforme')}</p>
          <ul className="connexion__atouts">
            {atouts.map((cle) => (
              <li key={cle}>{t(`connexion.${cle}`)}</li>
            ))}
          </ul>
          <p className="connexion__devise">{t('connexion.devise')}</p>
        </section>

        <section className="connexion__cote">
          <h1 className="connexion__titre">{t('connexion.titre')}</h1>
          <p className="connexion__sous-titre">{t('connexion.sousTitre')}</p>

          <form className="connexion__panneau" onSubmit={envoyer} noValidate>
            <Champ
              titre={t('connexion.login')}
              name="login"
              autoComplete="username"
              placeholder={t('connexion.exemple')}
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
            <Champ
              titre={t('connexion.motDePasse')}
              name="motDePasse"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
            />

            <button type="button" className="connexion__oubli" onClick={() => setAideOubli((v) => !v)}>
              {t('connexion.oubli')}
            </button>
            {aideOubli && <p className="connexion__aide-oubli">{t('connexion.oubliAide')}</p>}

            {erreur && (
              <p className="connexion__erreur" role="alert">
                {erreur}
              </p>
            )}

            <Bouton type="submit" className="connexion__bouton" disabled={envoi}>
              {envoi ? t('connexion.envoi') : t('connexion.bouton')}
            </Bouton>

            <p className="connexion__note">{t('connexion.blocage')}</p>
          </form>
        </section>
      </main>
    </div>
  );
}
