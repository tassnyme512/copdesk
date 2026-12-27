import { useTranslation } from 'react-i18next';
import type { Affaire } from '@/services/affairesService';
import { PastilleStatut } from '@/shared/ui';
import { Link } from 'react-router';
import { IconeOeil } from './Icones';

/** '2026-12-02' devient '02/12/2026'. */
const afficherDate = (date: string) => date.split('-').reverse().join('/');

interface TableauAffairesProps {
  affaires: Affaire[];
}

export function TableauAffaires({ affaires }: TableauAffairesProps) {
  const { t } = useTranslation();

  return (
    <div className="af-tableau-conteneur">
      <table className="af-tableau">
        <thead>
          <tr>
            <th scope="col" className="af-col-reference">{t('affaires.colonnes.reference')}</th>
            <th scope="col" className="af-col-description">{t('affaires.colonnes.description')}</th>
            <th scope="col" className="af-col-statut">{t('affaires.colonnes.statut')}</th>
            <th scope="col" className="af-col-date">{t('affaires.colonnes.dateCreation')}</th>
            <th scope="col" className="af-col-departement">{t('affaires.colonnes.departement')}</th>
            <th scope="col" className="af-col-actions">{t('affaires.colonnes.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {affaires.length === 0 && (
            <tr>
              <td colSpan={6} className="af-vide">
                {t('affaires.vide')}
              </td>
            </tr>
          )}
          {affaires.map((a) => (
            <tr key={a.id}>
              <td className="af-reference">
                <bdi>{a.reference}</bdi>
              </td>
              <td>
                <bdi>{a.description}</bdi>
              </td>
              <td>
                <PastilleStatut statut={a.statut} />
              </td>
              <td className="af-date">
                <time dateTime={a.dateCreation} dir="ltr">
                  {afficherDate(a.dateCreation)}
                </time>
              </td>
              <td>
                <bdi>{a.departement ?? '—'}</bdi>
              </td>
              <td>
                <div className="af-actions">
                  <Link
                    className="af-action af-action--voir"
                    to={`/affaires/${a.id}`}
                    aria-label={`${t('affaires.actions.voir')} ${a.reference}`}
                    title={t('affaires.actions.voir')}
                  >
                    <IconeOeil />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
