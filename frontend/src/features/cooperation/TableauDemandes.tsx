import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { PastilleStatut } from '@/shared/ui';
import type { Demande } from '@/services/cooperationService';

interface TableauDemandesProps {
  demandes: Demande[];
  /** Boutons d'une ligne (répondre, choisir les départements). Sans cette prop, pas de colonne. */
  actions?: (demande: Demande) => ReactNode;
}

/** Liste des demandes de coopération : la même pour les demandes reçues et envoyées. */
export function TableauDemandes({ demandes, actions }: TableauDemandesProps) {
  const { t } = useTranslation();

  return (
    <div className="cooperation__tableau-conteneur">
      <table className={`cooperation__tableau${actions ? ' cooperation__tableau--actions' : ''}`}>
        <thead>
          <tr>
            <th>{t('cooperation.colonnes.reference')}</th>
            <th>{t('cooperation.colonnes.commissariat')}</th>
            <th>{t('cooperation.colonnes.affaire')}</th>
            <th>{t('cooperation.colonnes.motif')}</th>
            <th>{t('cooperation.colonnes.date')}</th>
            <th>{t('cooperation.colonnes.statut')}</th>
            {actions && <th>{t('cooperation.colonneActions')}</th>}
          </tr>
        </thead>
        <tbody>
          {demandes.length === 0 && (
            <tr>
              <td colSpan={actions ? 7 : 6} className="cooperation__note">
                {t('cooperation.aucunResultat')}
              </td>
            </tr>
          )}
          {demandes.map((d) => (
            <tr key={d.id}>
              <td className="cooperation__reference">{d.reference}</td>
              <td>{d.commissariat}</td>
              <td>
                {/* L'émetteur voit toujours son affaire ; le destinataire, une fois la demande acceptée (F5) */}
                {d.sens === 'ENVOYEE' || d.statut === 'ACCEPTEE' ? (
                  <Link to={`/affaires/${d.affaireId}`}>{d.affaire}</Link>
                ) : (
                  d.affaire
                )}
                {d.transferee && <span className="cooperation__departements">{t('cooperation.transfert.fait')}</span>}
              </td>
              <td className="cooperation__motif">
                {d.motif}
                {d.motifRefus && (
                  <span className="cooperation__motif-refus">
                    {t('cooperation.reponse.motifAffiche', { motif: d.motifRefus })}
                  </span>
                )}
                {d.departements.length > 0 && (
                  <span className="cooperation__departements">
                    {t('cooperation.departements.affiches', { liste: d.departements.join(', ') })}
                  </span>
                )}
              </td>
              <td className="cooperation__date">{d.dateDemande}</td>
              <td>
                <PastilleStatut statut={d.statut} />
                {d.dateReponse && <span className="cooperation__departements">{d.dateReponse}</span>}
              </td>
              {actions && <td>{actions(d)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
