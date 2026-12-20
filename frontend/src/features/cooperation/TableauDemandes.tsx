import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PastilleStatut } from '@/shared/ui';
import type { DemandeExemple } from './donneesExemple';

interface TableauDemandesProps {
  demandes: DemandeExemple[];
  /** Boutons de réponse d'une ligne (demandes reçues, tâche 5.9). Sans cette prop, pas de colonne. */
  actions?: (demande: DemandeExemple) => ReactNode;
}

/** Liste des demandes de coopération : la même pour les demandes reçues et envoyées. */
export function TableauDemandes({ demandes, actions }: TableauDemandesProps) {
  const { t } = useTranslation();

  if (demandes.length === 0) return <p>{t('cooperation.vide')}</p>;

  return (
    <div className="tableau-conteneur">
      <table className="tableau">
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
          {demandes.map((d) => (
            <tr key={d.reference}>
              <td className="cooperation__sans-retour">{d.reference}</td>
              <td>{d.commissariat}</td>
              <td className="cooperation__sans-retour">{d.affaire}</td>
              <td className="cooperation__motif">
                {d.motif}
                {d.motifRefus && (
                  <span className="cooperation__motif-refus">
                    {t('cooperation.reponse.motifAffiche', { motif: d.motifRefus })}
                  </span>
                )}
              </td>
              <td className="cooperation__sans-retour">{d.date}</td>
              <td>
                <PastilleStatut statut={d.statut} />
              </td>
              {actions && <td className="cooperation__sans-retour">{actions(d)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
