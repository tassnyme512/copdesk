import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { affecterAffaire, retirerOfficier } from '@/services/affairesService';
import { api } from '@/services/api';
import type { OfficierDepartement } from '@/services/departementService';
import { Bouton } from '@/shared/ui';
import { Cadre } from './Cadre';
import { useAffaire } from './useAffaire';

/** Le chef confie l'affaire à un ou plusieurs officiers de son département. */
export function PageAffecterAffaire() {
  const { t } = useTranslation();
  const { affaire, setAffaire, erreur } = useAffaire();
  const [officiers, setOfficiers] = useState<OfficierDepartement[] | null>(null);
  const [echec, setEchec] = useState('');

  useEffect(() => {
    api<OfficierDepartement[]>('/departements/mon-equipe')
      .then(setOfficiers)
      .catch(() => setEchec('affaires.affecter.erreurListe'));
  }, []);

  /** Confie l'affaire à l'officier, ou la lui retire s'il en est déjà chargé. */
  const changer = (officierId: number, charge: boolean) => {
    if (!affaire) return;
    setEchec('');
    const appel = charge ? retirerOfficier : affecterAffaire;
    appel(affaire.id, officierId)
      .then(setAffaire)
      .catch(() => setEchec('affaires.formulaire.erreur'));
  };

  return (
    <Cadre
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
                const action = charge ? 'affaires.affecter.retirer' : 'affaires.affecter.confier';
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
                    {charge && <span className="af-choisi">{t('affaires.affecter.charge')}</span>}
                    <Bouton
                      variante={charge ? 'secondaire' : 'principal'}
                      disabled={!affaire.peutAffecter}
                      onClick={() => changer(o.id, charge)}
                      aria-label={`${t(action)} ${o.prenom} ${o.nom}`}
                    >
                      {t(action)}
                    </Bouton>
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
