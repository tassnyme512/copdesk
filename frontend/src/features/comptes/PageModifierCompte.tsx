import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ErreurApi } from '@/services/api';
import { lireCompte, modifierCompte } from '@/services/compteService';
import type { CompteResume } from '@/services/compteService';
import type { RoleCompte } from '@/shared/constants/enums';
import { useAuth } from '@/shared/auth';
import { BarreNavigation, Champ, FenetreConfirmation } from '@/shared/ui';
import './comptes.css';

const ROLES: RoleCompte[] = ['OFFICIER', 'CHEF_DEPARTEMENT', 'CHEF_COMMISSARIAT', 'ADMINISTRATEUR'];

/**
 * Tâche 1.10 : changer le rôle, la langue et le statut d'un compte,
 * d'après la maquette Figma « m3-modifier-compte-fr ». Désactiver demande une confirmation.
 */
export function PageModifierCompte() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const [compte, setCompte] = useState<CompteResume | null>(null);
  const [role, setRole] = useState<RoleCompte>('OFFICIER');
  const [langue, setLangue] = useState<'fr' | 'ar'>('fr');
  const [actif, setActif] = useState(true);
  const [confirmation, setConfirmation] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    lireCompte(Number(id))
      .then((c) => {
        setCompte(c);
        setRole(c.role);
        setLangue(c.langue);
        setActif(c.actif);
      })
      .catch(() => setErreur(t('modifierCompte.erreurs.chargement')));
  }, [id, t]);

  const soiMeme = compte?.login === utilisateur?.login;

  function demanderEnregistrement(e: FormEvent) {
    e.preventDefault();
    if (!compte) return;
    // Désactiver un compte bloque la personne : on demande d'abord une confirmation.
    if (compte.actif && !actif) setConfirmation(true);
    else void enregistrer();
  }

  async function enregistrer() {
    if (!compte) return;
    setConfirmation(false);
    setErreur('');
    setEnvoi(true);
    try {
      const c = await modifierCompte(compte.id, { role, langue, actif });
      navigate('/comptes', { state: { message: t('modifierCompte.enregistre', { login: c.login }) } });
    } catch (err) {
      const statut = err instanceof ErreurApi ? err.statut : 0;
      setErreur(t(statut === 409 ? 'modifierCompte.erreurs.soiMeme' : 'modifierCompte.erreurs.serveur'));
    } finally {
      setEnvoi(false);
    }
  }

  async function seDeconnecter() {
    await deconnecter();
    navigate('/connexion', { replace: true });
  }

  return (
    <div className="cp-page">
      <span className="cp-lumiere" aria-hidden="true" />
      <div className="cp-conteneur">
        {utilisateur && (
          <BarreNavigation
            role={utilisateur.role}
            nom={`${utilisateur.prenom} ${utilisateur.nom}`}
            onDeconnexion={() => void seDeconnecter()}
          />
        )}

        <div className="cp-entete">
          <div>
            <h1 className="cp-titre">{t('modifierCompte.titre')}</h1>
            <p className="cp-sous-titre">{t('comptes.sousTitre')}</p>
          </div>
        </div>

        <form className="cp-panneau nc-panneau" onSubmit={demanderEnregistrement} noValidate>
          {!compte && !erreur && (
            <p className="nc-aide" role="status">
              {t('modifierCompte.chargement')}
            </p>
          )}

          {compte && (
            <>
              <h2 className="nc-titre">
                {compte.prenom} {compte.nom}
              </h2>
              <p className="nc-aide">{t('modifierCompte.aide')}</p>

              <Champ titre={t('nouveauCompte.employe')} value={`${compte.prenom} ${compte.nom}`} readOnly />
              <Champ titre={t('nouveauCompte.login')} value={compte.login} readOnly />

              <fieldset className="nc-choix" disabled={soiMeme}>
                <legend className="champ__titre">{t('nouveauCompte.role')}</legend>
                <div className="nc-options">
                  {ROLES.map((r) => (
                    <label key={r} className="nc-option">
                      <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
                      <span>{t(`roles.${r}`)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="nc-choix">
                <legend className="champ__titre">{t('nouveauCompte.langue')}</legend>
                <div className="nc-options">
                  {(['fr', 'ar'] as const).map((l) => (
                    <label key={l} className="nc-option">
                      <input type="radio" name="langue" value={l} checked={langue === l} onChange={() => setLangue(l)} />
                      <span>{t(`nouveauCompte.langues.${l}`)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="nc-choix" disabled={soiMeme}>
                <legend className="champ__titre">{t('modifierCompte.statut')}</legend>
                <div className="nc-options">
                  {[true, false].map((a) => (
                    <label key={String(a)} className="nc-option">
                      <input type="radio" name="actif" checked={actif === a} onChange={() => setActif(a)} />
                      <span>{t(a ? 'comptes.actif' : 'comptes.inactif')}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {soiMeme && <p className="nc-aide">{t('modifierCompte.soiMemeAide')}</p>}
            </>
          )}

          {erreur && (
            <p className="nc-erreur" role="alert">
              {erreur}
            </p>
          )}

          <div className="nc-actions">
            <button type="submit" className="cp-bouton-or nc-bouton" disabled={!compte || envoi}>
              {envoi ? t('modifierCompte.envoi') : t('modifierCompte.enregistrer')}
            </button>
            <button type="button" className="nc-bouton-secondaire" onClick={() => navigate('/comptes')}>
              {t('nouveauCompte.annuler')}
            </button>
          </div>
        </form>
      </div>

      <FenetreConfirmation
        ouverte={confirmation}
        danger
        texte={t('modifierCompte.confirmer', { nom: compte ? `${compte.prenom} ${compte.nom}` : '' })}
        onConfirmer={() => void enregistrer()}
        onAnnuler={() => setConfirmation(false)}
      />
    </div>
  );
}
