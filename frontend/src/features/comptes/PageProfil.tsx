import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ErreurApi } from '@/services/api';
import { changerLangue, changerMotDePasse, lireProfil } from '@/services/profilService';
import type { Profil } from '@/services/profilService';
import { useAuth } from '@/shared/auth';
import { BarreNavigation, Champ } from '@/shared/ui';
import './profil.css';

type Message = { type: 'succes' | 'erreur'; texte: string } | null;

function initiales(prenom: string, nom: string) {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
}

/** Tâche 1.11 : « Mon profil », d'après la maquette Figma « m1-profil-fr ». */
export function PageProfil() {
  const { t, i18n } = useTranslation();
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const [profil, setProfil] = useState<Profil | null>(null);
  const [erreurChargement, setErreurChargement] = useState(false);
  const [langue, setLangue] = useState<'fr' | 'ar'>('fr');
  const [actuel, setActuel] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState<Message>(null);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    lireProfil()
      .then((p) => {
        setProfil(p);
        setLangue(p.langue);
      })
      .catch(() => setErreurChargement(true));
  }, []);

  async function seDeconnecter() {
    await deconnecter();
    navigate('/connexion', { replace: true });
  }

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    if (!profil) return;
    setMessage(null);

    const changeMotDePasse = actuel !== '' || nouveau !== '' || confirmation !== '';
    if (changeMotDePasse) {
      if (!actuel || !nouveau || !confirmation) return setMessage({ type: 'erreur', texte: t('profil.erreurs.vides') });
      if (nouveau.length < 8) return setMessage({ type: 'erreur', texte: t('profil.erreurs.court') });
      if (nouveau !== confirmation) return setMessage({ type: 'erreur', texte: t('profil.erreurs.confirmation') });
    }
    const changeLangue = langue !== profil.langue;
    if (!changeMotDePasse && !changeLangue) return setMessage({ type: 'succes', texte: t('profil.rien') });

    setEnvoi(true);
    try {
      if (changeMotDePasse) await changerMotDePasse(actuel, nouveau);
      if (changeLangue) {
        await changerLangue(langue);
        setProfil({ ...profil, langue });
        void i18n.changeLanguage(langue);
      }
      setActuel('');
      setNouveau('');
      setConfirmation('');
      setMessage({ type: 'succes', texte: t('profil.enregistre') });
    } catch (err) {
      const actuelFaux = err instanceof ErreurApi && err.statut === 400;
      setMessage({ type: 'erreur', texte: t(actuelFaux ? 'profil.erreurs.actuel' : 'profil.erreurs.serveur') });
    } finally {
      setEnvoi(false);
    }
  }

  const vide = '—';
  const membreDepuis = profil?.dateEmbauche
    ? new Date(profil.dateEmbauche).toLocaleDateString(i18n.resolvedLanguage, { month: '2-digit', year: 'numeric' })
    : vide;

  return (
    <div className="pf-page">
      <span className="pf-lumiere" aria-hidden="true" />
      <div className="pf-conteneur">
        {utilisateur && (
          <BarreNavigation
            role={utilisateur.role}
            nom={`${utilisateur.prenom} ${utilisateur.nom}`}
            onDeconnexion={() => void seDeconnecter()}
          />
        )}

        {erreurChargement && (
          <p className="pf-message pf-message--erreur" role="alert">
            {t('profil.erreurs.chargement')}
          </p>
        )}
        {!erreurChargement && !profil && (
          <p className="pf-message" role="status">
            {t('profil.chargement')}
          </p>
        )}

        {profil && (
          <form onSubmit={enregistrer} noValidate>
            <div className="pf-entete">
              <div>
                <h1 className="pf-titre">{t('profil.titre')}</h1>
                <p className="pf-sous-titre">{t('profil.sousTitre')}</p>
              </div>
              <div className="pf-actions">
                <button type="button" className="pf-bouton pf-bouton--rouge" onClick={() => void seDeconnecter()}>
                  {t('profil.deconnexion')}
                </button>
                <button type="submit" className="pf-bouton pf-bouton--or" disabled={envoi}>
                  {envoi ? t('profil.envoi') : t('profil.enregistrer')}
                </button>
              </div>
            </div>

            {message && (
              <p className={`pf-message pf-message--${message.type}`} role={message.type === 'erreur' ? 'alert' : 'status'}>
                {message.texte}
              </p>
            )}

            <div className="pf-grille">
              <aside className="pf-carte pf-identite">
                <span className="pf-avatar" aria-hidden="true">
                  {initiales(profil.prenom, profil.nom)}
                </span>
                <p className="pf-nom">
                  {profil.prenom} {profil.nom}
                </p>
                <p className="pf-grade">{profil.grade ?? t(`roles.${profil.role}`)}</p>
                <p className="pf-matricule">
                  {t('profil.champs.matricule')} {profil.matricule}
                </p>
                <hr className="pf-separateur" />
                <dl className="pf-details">
                  <dt>{t('profil.statut')}</dt>
                  <dd>{t(profil.actif ? 'profil.actif' : 'profil.inactif')}</dd>
                  <dt>{t('profil.membreDepuis')}</dt>
                  <dd>{membreDepuis}</dd>
                  <dt>{t('profil.role')}</dt>
                  <dd>{t(`roles.${profil.role}`)}</dd>
                </dl>
                <fieldset className="pf-langue">
                  <legend>{t('profil.langue')}</legend>
                  {(['fr', 'ar'] as const).map((l) => (
                    <label key={l} className="pf-langue__choix">
                      <input type="radio" name="langue" value={l} checked={langue === l} onChange={() => setLangue(l)} />
                      <span lang={l}>{l === 'fr' ? 'Français' : 'العربية'}</span>
                    </label>
                  ))}
                </fieldset>
              </aside>

              <section className="pf-carte pf-formulaire">
                <h2 className="pf-section">{t('profil.informations')}</h2>
                <div className="pf-champs pf-champs--2">
                  <Champ titre={t('profil.champs.nom')} value={`${profil.prenom} ${profil.nom}`} readOnly />
                  <Champ titre={t('profil.champs.matricule')} value={profil.matricule} readOnly />
                  <Champ titre={t('profil.champs.grade')} value={profil.grade ?? vide} readOnly />
                  <Champ titre={t('profil.champs.commissariat')} value={profil.commissariat ?? vide} readOnly />
                  <Champ titre={t('profil.champs.email')} value={profil.email ?? vide} readOnly dir="ltr" />
                  <Champ titre={t('profil.champs.telephone')} value={profil.telephone ?? vide} readOnly dir="ltr" />
                </div>

                <h2 className="pf-section pf-section--securite">{t('profil.securite')}</h2>
                <div className="pf-champs pf-champs--3">
                  <Champ
                    titre={t('profil.champs.actuel')}
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={actuel}
                    onChange={(e) => setActuel(e.target.value)}
                  />
                  <Champ
                    titre={t('profil.champs.nouveau')}
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={nouveau}
                    onChange={(e) => setNouveau(e.target.value)}
                  />
                  <Champ
                    titre={t('profil.champs.confirmation')}
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                  />
                </div>
                <p className="pf-aide">{t('profil.aideMotDePasse')}</p>
              </section>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
