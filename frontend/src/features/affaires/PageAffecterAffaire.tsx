import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { affecterAffaire } from '@/services/affairesService';
import { getOfficiersDepartement } from '@/services/departementService';
import type { OfficierDepartement } from '@/services/departementService';
import { Bouton } from '@/shared/ui';
import { Cadre } from './Cadre';
import { useAffaire } from './useAffaire';
import { useRole } from './useRole';

/** Le chef confie l'affaire à un ou plusieurs officiers de son département. */
export function PageAffecterAffaire() {
  const { t } = useTranslation();
  const role = useRole();
  const { affaire, setAffaire, erreur } = useAffaire();
  const [officiers, setOfficiers] = useState<OfficierDepartement[] | null>(null);
  const [echec, setEchec] = useState('');

  const departementId = affaire?.departementId;
  useEffect(() => {
    if (!departementId) return;
    getOfficiersDepartement(departementId)
      .then(setOfficiers)
      .catch(() => setEchec('affaires.affecter.erreurListe'));
  }, [departementId]);

  const confier = (officierId: number) => {
    if (!affaire) return;
    setEchec('');
    affecterAffaire(affaire.id, officierId)
      .then(setAffaire)
      .catch(() => setEchec('affaires.formulaire.erreur'));
  };

  return (
    <Cadre
      role={role}
      titre={t('affaires.affecter.titre')}
      sousTitre={t('affaires.affecter.sousTitre')}
      boutons={
        <Link to={affaire ? `/affaires/${affaire.id}` : '/affaires'} className="af-bouton">
          {t('affaires.detail.retour')}
        </Link>
      }
    >
      {(erreur || echec) && (
        <p className="af-message" role="alert">
          {t(erreur || echec)}
        </p>
      )}

      {affaire && (
        <div className="af-colonnes">
          <section className="af-panneau">
            <h2>{t('affaires.affecter.officiers')}</h2>
            {officiers?.length === 0 && <p className="af-discret">{t('affaires.affecter.aucun')}</p>}
            <ul className="af-liste">
              {officiers?.map((o) => {
                const charge = affaire.officiers.some((dejaCharge) => dejaCharge.id === o.id);
                return (
                  <li key={o.id} className={`af-carte ${charge ? 'af-carte--choisie' : ''}`.trim()}>
                    <div>
                      <strong>
                        <bdi>
                          {o.prenom} {o.nom}
                        </bdi>
                      </strong>
                      <small>
                        <bdi>{o.grade}</bdi>
                      </small>
                    </div>
                    {charge ? (
                      <span className="af-choisi">{t('affaires.affecter.charge')}</span>
                    ) : (
                      <Bouton onClick={() => confier(o.id)} aria-label={`${t('affaires.affecter.confier')} ${o.prenom} ${o.nom}`}>
                        {t('affaires.affecter.confier')}
                      </Bouton>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="af-panneau">
            <h2>
              <bdi>{affaire.reference}</bdi>
            </h2>
            <p className="af-texte" dir="auto">
              {affaire.description}
            </p>
            <p className="af-discret">
              <bdi>{affaire.departement}</bdi>
            </p>
          </section>
        </div>
      )}
    </Cadre>
  );
}
