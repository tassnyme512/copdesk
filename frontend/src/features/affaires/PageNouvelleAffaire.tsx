import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { creerAffaire } from '@/services/affairesService';
import { ErreurApi } from '@/services/api';
import { Champ } from '@/shared/ui';
import { Cadre } from './Cadre';
import { useRole } from './useRole';
import { ZoneTexte } from './ZoneTexte';

/** Le chef de département crée une affaire. Le statut, la date et le département sont remplis par le serveur. */
export function PageNouvelleAffaire() {
  const { t } = useTranslation();
  const role = useRole();
  const navigate = useNavigate();

  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [verifie, setVerifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [dejaUtilisee, setDejaUtilisee] = useState(false);
  const [erreur, setErreur] = useState(false);

  const enregistrer = (e: FormEvent) => {
    e.preventDefault();
    setVerifie(true);
    setErreur(false);
    if (reference.trim() === '' || description.trim() === '') return;

    setEnvoi(true);
    creerAffaire({ reference, description })
      .then((affaire) => navigate(`/affaires/${affaire.id}`))
      .catch((e) => {
        if (e instanceof ErreurApi && e.statut === 409) setDejaUtilisee(true);
        else setErreur(true);
        setEnvoi(false);
      });
  };

  const obligatoire = (valeur: string) =>
    verifie && valeur.trim() === '' ? t('affaires.formulaire.obligatoire') : undefined;

  return (
    <Cadre role={role} titre={t('affaires.nouvelle.titre')} sousTitre={t('affaires.nouvelle.sousTitre')}>
      <form className="af-panneau af-formulaire" onSubmit={enregistrer} noValidate>
        <Champ
          titre={t('affaires.colonnes.reference')}
          placeholder="PV-2026-045"
          maxLength={30}
          value={reference}
          onChange={(e) => {
            setReference(e.target.value);
            setDejaUtilisee(false);
          }}
          erreur={dejaUtilisee ? t('affaires.nouvelle.dejaUtilisee') : obligatoire(reference)}
        />
        <ZoneTexte
          titre={t('affaires.colonnes.description')}
          placeholder={t('affaires.nouvelle.aide')}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          erreur={obligatoire(description)}
        />
        {erreur && (
          <p className="af-erreur" role="alert">
            {t('affaires.formulaire.erreur')}
          </p>
        )}
        <div className="af-boutons">
          <button type="submit" className="af-bouton af-bouton--principal" disabled={envoi}>
            {t('affaires.nouvelle.creer')}
          </button>
          <Link to="/affaires" className="af-bouton">
            {t('commun.annuler')}
          </Link>
        </div>
      </form>
    </Cadre>
  );
}
