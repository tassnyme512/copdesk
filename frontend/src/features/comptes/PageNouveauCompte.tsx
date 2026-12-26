import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ErreurApi } from '@/services/api';
import { creerCompte, listerEmployesSansCompte } from '@/services/compteService';
import type { EmployeSansCompte } from '@/services/compteService';
import type { RoleCompte } from '@/shared/constants/enums';
import { useAuth } from '@/shared/auth';
import { BarreNavigation, Champ } from '@/shared/ui';
import './comptes.css';

const ROLES: RoleCompte[] = ['OFFICIER', 'CHEF_DEPARTEMENT', 'CHEF_COMMISSARIAT', 'ADMINISTRATEUR'];

/** Tâche 1.9 : créer un compte, d'après la maquette Figma « m3-nouveau-compte-fr ». */
export function PageNouveauCompte() {
  const { t } = useTranslation();
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const [employes, setEmployes] = useState<EmployeSansCompte[] | null>(null);
  const [employeId, setEmployeId] = useState('');
  const [login, setLogin] = useState('');
  const [role, setRole] = useState<RoleCompte>('OFFICIER');
  const [langue, setLangue] = useState<'fr' | 'ar'>('fr');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    listerEmployesSansCompte()
      .then(setEmployes)
      .catch(() => setErreur(t('nouveauCompte.erreurs.chargement')));
  }, [t]);

  /** Choisir un employé remplit le login (son matricule) et le rôle qui correspond à son poste. */
  function choisirEmploye(id: string) {
    setEmployeId(id);
    const e = employes?.find((x) => String(x.id) === id);
    if (e) {
      setLogin(e.matricule);
      setRole(e.roleConseille);
    }
  }

  async function envoyer(ev: FormEvent) {
    ev.preventDefault();
    if (!employeId || !login.trim() || !motDePasse) return setErreur(t('nouveauCompte.erreurs.vides'));
    if (motDePasse.length < 8) return setErreur(t('nouveauCompte.erreurs.court'));
    setErreur('');
    setEnvoi(true);
    try {
      const compte = await creerCompte({ employeId: Number(employeId), login: login.trim(), motDePasse, role, langue });
      navigate('/comptes', { state: { message: t('nouveauCompte.cree', { login: compte.login }) } });
    } catch (err) {
      const statut = err instanceof ErreurApi ? err.statut : 0;
      setErreur(t(statut === 409 ? 'nouveauCompte.erreurs.doublon' : 'nouveauCompte.erreurs.serveur'));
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
            <h1 className="cp-titre">{t('comptes.titre')}</h1>
            <p className="cp-sous-titre">{t('comptes.sousTitre')}</p>
          </div>
        </div>

        <form className="cp-panneau nc-panneau" onSubmit={envoyer} noValidate>
          <h2 className="nc-titre">{t('nouveauCompte.titre')}</h2>
          <p className="nc-aide">{t('nouveauCompte.aide')}</p>

          <label className="champ">
            <span className="champ__titre">{t('nouveauCompte.employe')}</span>
            <select
              className="champ__saisie"
              value={employeId}
              onChange={(e) => choisirEmploye(e.target.value)}
              disabled={!employes}
            >
              <option value="">{employes ? t('nouveauCompte.choisir') : t('nouveauCompte.chargement')}</option>
              {employes?.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.matricule} · {e.prenom} {e.nom}
                </option>
              ))}
            </select>
          </label>
          {employes?.length === 0 && <p className="nc-aide">{t('nouveauCompte.aucun')}</p>}

          <Champ
            titre={t('nouveauCompte.login')}
            name="login"
            autoComplete="off"
            placeholder={t('nouveauCompte.login')}
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />

          <fieldset className="nc-choix">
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

          <Champ
            titre={t('nouveauCompte.motDePasse')}
            name="motDePasse"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••••"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
          />

          {erreur && (
            <p className="nc-erreur" role="alert">
              {erreur}
            </p>
          )}

          <button type="submit" className="cp-bouton-or nc-bouton" disabled={envoi || !employes}>
            {envoi ? t('nouveauCompte.envoi') : t('nouveauCompte.bouton')}
          </button>
          <button type="button" className="nc-annuler" onClick={() => navigate('/comptes')}>
            {t('nouveauCompte.annuler')}
          </button>
        </form>
      </div>
    </div>
  );
}
