import { useTranslation } from 'react-i18next';
import { PastilleStatut } from '@/shared/ui';
import type { DemandeExemple } from './donneesExemple';

interface TableauDemandesProps {
  demandes: DemandeExemple[];
}

/** Liste des demandes de coopération : la même pour les demandes reçues et envoyées. */
export function TableauDemandes({ demandes }: TableauDemandesProps) {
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
          </tr>
        </thead>
        <tbody>
          {demandes.map((d) => (
            <tr key={d.reference}>
              <td style={{ whiteSpace: 'nowrap' }}>{d.reference}</td>
              <td>{d.commissariat}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{d.affaire}</td>
              <td style={{ minWidth: '14rem' }}>{d.motif}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{d.date}</td>
              <td>
                <PastilleStatut statut={d.statut} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
