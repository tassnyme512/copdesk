import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { enregistrerProcedure, listerPersonnesAffaire } from '@/services/affairesService';
import type { PersonneAffaire } from '@/services/affairesService';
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

  const idPersonne = useId();
  const [personnes, setPersonnes] = useState<PersonneAffaire[]>([]);
  const [personneId, setPersonneId] = useState('');
  const [description, setDescription] = useState('');
  const [verifie, setVerifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState(false);

  /** Pour une arrestation, le choix est obligatoire et limité aux suspects. */
  const arrestation = type === 'ARRESTATION';
  const affaireId = affaire?.id;

  useEffect(() => {
    if (!affaireId) return;
    listerPersonnesAffaire(affaireId)
      .then((liste) => setPersonnes(arrestation ? liste.filter((p) => p.role === 'SUSPECT') : liste))
      .catch(() => setEchec(true));
  }, [affaireId, arrestation]);

  const enregistrer = (e: FormEvent) => {
    e.preventDefault();
    setVerifie(true);
    setEchec(false);
    if (!affaire || description.trim() === '' || (arrestation && personneId === '')) return;

    setEnvoi(true);
    enregistrerProcedure(affaire.id, { type, description, personneId: personneId === '' ? null : Number(personneId) })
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
          <div className={`champ ${verifie && arrestation && personneId === '' ? 'champ--erreur' : ''}`.trim()}>
            <label className="champ__titre" htmlFor={idPersonne}>
              {t(`affaires.procedures.${type}.personne`)}
            </label>
            <select
              id={idPersonne}
              className="champ__saisie"
              value={personneId}
              onChange={(e) => setPersonneId(e.target.value)}
            >
              <option value="">{t(arrestation ? 'affaires.procedures.choisir' : 'affaires.procedures.aucune')}</option>
              {personnes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.prenom} {p.nom} ({t(`personnesImpliquees.roles.${p.role}`)})
                </option>
              ))}
            </select>
            {arrestation && personnes.length === 0 && (
              <span className="af-discret">{t('affaires.procedures.aucunSuspect')}</span>
            )}
            {verifie && arrestation && personneId === '' && (
              <span className="champ__erreur" role="alert">
                {t('affaires.formulaire.obligatoire')}
              </span>
            )}
          </div>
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
