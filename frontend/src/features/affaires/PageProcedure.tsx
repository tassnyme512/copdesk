import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { enregistrerProcedure } from '@/services/affairesService';
import type { TypeProcedure } from '@/shared/constants/enums';
import { Cadre } from './Cadre';
import { useAffaire } from './useAffaire';
import { useRole } from './useRole';
import { ZoneTexte } from './ZoneTexte';

/** Un seul formulaire pour les procédures : seuls les textes changent selon le type. */
export function PageProcedure({ type }: { type: TypeProcedure }) {
  const { t } = useTranslation();
  const role = useRole();
  const navigate = useNavigate();
  const { affaire, erreur } = useAffaire();

  const [description, setDescription] = useState('');
  const [verifie, setVerifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState(false);

  const enregistrer = (e: FormEvent) => {
    e.preventDefault();
    setVerifie(true);
    setEchec(false);
    if (!affaire || description.trim() === '') return;

    setEnvoi(true);
    enregistrerProcedure(affaire.id, { type, description })
      .then(() => navigate(`/affaires/${affaire.id}`, { state: { message: `affaires.procedures.${type}.succes` } }))
      .catch(() => {
        setEchec(true);
        setEnvoi(false);
      });
  };

  return (
    <Cadre
      role={role}
      titre={t(`affaires.procedures.${type}.titre`)}
      sousTitre={
        affaire && (
          <bdi>
            {affaire.reference} · {affaire.description}
          </bdi>
        )
      }
    >
      {erreur && (
        <p className="af-message" role="alert">
          {t(erreur)}
        </p>
      )}

      {affaire && (
        <form className="af-panneau af-formulaire" onSubmit={enregistrer} noValidate>
          <ZoneTexte
            titre={t(`affaires.procedures.${type}.texte`)}
            placeholder={t(`affaires.procedures.${type}.aide`)}
            maxLength={4000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            erreur={verifie && description.trim() === '' ? t('affaires.formulaire.obligatoire') : undefined}
          />
          {echec && (
            <p className="af-erreur" role="alert">
              {t('affaires.formulaire.erreur')}
            </p>
          )}
          <div className="af-boutons">
            <button type="submit" className="af-bouton af-bouton--principal" disabled={envoi}>
              {t(`affaires.procedures.${type}.enregistrer`)}
            </button>
            <Link to={`/affaires/${affaire.id}`} className="af-bouton">
              {t('commun.annuler')}
            </Link>
          </div>
        </form>
      )}
    </Cadre>
  );
}
