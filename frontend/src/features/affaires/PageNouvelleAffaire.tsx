import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { creerAffaire } from '@/services/affairesService';
import { Cadre } from './Cadre';
import { ZoneTexte } from './ZoneTexte';

/** Le chef de département crée une affaire. Le numéro, le statut, la date et le département sont remplis par le serveur. */
export function PageNouvelleAffaire() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [description, setDescription] = useState('');
  const [verifie, setVerifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(false);

  const enregistrer = (e: FormEvent) => {
    e.preventDefault();
    setVerifie(true);
    setErreur(false);
    if (description.trim() === '') return;

    setEnvoi(true);
    creerAffaire(description)
      .then((affaire) => navigate(`/affaires/${affaire.id}`))
      .catch(() => {
        setErreur(true);
        setEnvoi(false);
      });
  };

  return (
    <Cadre titre={t('affaires.nouvelle.titre')} sousTitre={t('affaires.nouvelle.sousTitre')}>
      <form className="af-panneau af-formulaire" onSubmit={enregistrer} noValidate>
        <ZoneTexte
          titre={t('affaires.colonnes.description')}
          placeholder={t('affaires.nouvelle.aide')}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          erreur={verifie && description.trim() === '' ? t('affaires.formulaire.obligatoire') : undefined}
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
