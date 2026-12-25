import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { archiverAffaire, cloturerAffaire } from '@/services/affairesService';
import { FenetreConfirmation, PastilleStatut } from '@/shared/ui';
import { Cadre } from './Cadre';
import { afficherDate } from './dates';
import { Historique } from './Historique';
import { useAffaire } from './useAffaire';
import { useRole } from './useRole';

/** Toutes les informations d'une affaire. */
export function PageDetailAffaire() {
  const { t } = useTranslation();
  const role = useRole();
  const { affaire, setAffaire, erreur } = useAffaire();
  /** Le texte de réussite laissé par la page précédente, par exemple « Plainte enregistrée ». */
  const message: string | undefined = useLocation().state?.message;
  const [confirmation, setConfirmation] = useState(false);
  const [echec, setEchec] = useState(false);

  /** Une affaire clôturée ou archivée ne se modifie plus. */
  const modifiable = affaire?.statut === 'OUVERTE' || affaire?.statut === 'EN_ENQUETE';

  /** L'étape suivante de l'affaire : clôturer, puis archiver. */
  const etape = affaire?.statut === 'CLOTUREE' ? 'archivage' : 'cloture';

  const passerALEtapeSuivante = () => {
    if (!affaire) return;
    setConfirmation(false);
    setEchec(false);
    const appel = etape === 'archivage' ? archiverAffaire : cloturerAffaire;
    appel(affaire.id)
      .then(setAffaire)
      .catch(() => setEchec(true));
  };

  return (
    <Cadre
      role={role}
      titre={t('affaires.detail.titre')}
      sousTitre={affaire && <bdi>{affaire.reference}</bdi>}
      boutons={
        <>
          <Link to="/affaires" className="af-bouton">
            {t('affaires.detail.retour')}
          </Link>
          {affaire && modifiable && role === 'CHEF_DEPARTEMENT' && (
            <Link to={`/affaires/${affaire.id}/affecter`} className="af-bouton af-bouton--or">
              {t('affaires.affecter.bouton')}
            </Link>
          )}
          {affaire && modifiable && role === 'OFFICIER' && (
            <>
              <Link to={`/affaires/${affaire.id}/plainte`} className="af-bouton">
                {t('affaires.procedures.PLAINTE.bouton')}
              </Link>
              <Link to={`/affaires/${affaire.id}/enquete`} className="af-bouton">
                {t('affaires.procedures.ENQUETE.bouton')}
              </Link>
              <Link to={`/affaires/${affaire.id}/arrestation`} className="af-bouton">
                {t('affaires.procedures.ARRESTATION.bouton')}
              </Link>
            </>
          )}
          {(affaire?.statut === 'EN_ENQUETE' || affaire?.statut === 'CLOTUREE') && role === 'OFFICIER' && (
            <button type="button" className="af-bouton af-bouton--or" onClick={() => setConfirmation(true)}>
              {t(`affaires.${etape}.bouton`)}
            </button>
          )}
        </>
      }
    >
      {message && (
        <p className="af-succes" role="status">
          {t(message)}
        </p>
      )}
      {echec && (
        <p className="af-message" role="alert">
          {t('affaires.formulaire.erreur')}
        </p>
      )}
      {erreur && (
        <p className="af-message" role="alert">
          {t(erreur)}
        </p>
      )}
      {!affaire && !erreur && <p className="af-message">{t('affaires.detail.chargement')}</p>}

      {affaire && (
        <div className="af-colonnes">
          <section className="af-panneau">
            <h2>{t('affaires.detail.informations')}</h2>
            <dl className="af-infos">
              <div>
                <dt>{t('affaires.colonnes.reference')}</dt>
                <dd className="af-reference">
                  <bdi>{affaire.reference}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t('affaires.colonnes.statut')}</dt>
                <dd>
                  <PastilleStatut statut={affaire.statut} />
                </dd>
              </div>
              <div className="af-large">
                <dt>{t('affaires.colonnes.description')}</dt>
                <dd className="af-texte" dir="auto">
                  {affaire.description}
                </dd>
              </div>
              <div>
                <dt>{t('affaires.colonnes.dateCreation')}</dt>
                <dd>
                  <bdi>{afficherDate(affaire.dateCreation)}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t('affaires.colonnes.departement')}</dt>
                <dd>
                  <bdi>{affaire.departement ?? '—'}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t('affaires.detail.createur')}</dt>
                <dd>
                  <bdi>{affaire.createur}</bdi>
                </dd>
              </div>
            </dl>
          </section>

          <section className="af-panneau">
            <h2>{t('affaires.detail.officiers', { n: affaire.officiers.length })}</h2>
            {affaire.officiers.length === 0 && <p className="af-discret">{t('affaires.detail.aucunOfficier')}</p>}
            <ul className="af-liste">
              {affaire.officiers.map((o) => (
                <li key={o.id} className="af-carte">
                  <div>
                    <strong>
                      <bdi>{o.nom}</bdi>
                    </strong>
                    <small>
                      <bdi>{o.grade}</bdi>
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <Historique affaireId={affaire.id} />
        </div>
      )}

      <FenetreConfirmation
        ouverte={confirmation}
        texte={t(`affaires.${etape}.confirmation`, { reference: affaire?.reference })}
        onConfirmer={passerALEtapeSuivante}
        onAnnuler={() => setConfirmation(false)}
      />
    </Cadre>
  );
}
