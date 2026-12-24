import { useTranslation } from 'react-i18next';
import type { Affaire } from '@/services/affairesService';
import { PastilleStatut } from '@/shared/ui';
import { IconeArchive, IconeCrayon, IconeOeil, IconePersonnes } from './Icones';

/** Les écrans derrière ces boutons n'existent pas encore : ils restent désactivés. */
const ACTIONS = [
  { cle: 'voir', Icone: IconeOeil }, // tâche 3.4
  { cle: 'modifier', Icone: IconeCrayon },
  { cle: 'personnes', Icone: IconePersonnes }, // lot 4
  { cle: 'archiver', Icone: IconeArchive }, // tâche 3.12
] as const;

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
                  {ACTIONS.map(({ cle, Icone }) => (
                    <button
                      key={cle}
                      type="button"
                      disabled
                      className={`af-action af-action--${cle}`}
                      aria-label={`${t(`affaires.actions.${cle}`)} ${a.reference}`}
                      title={t('affaires.actions.bientot', { action: t(`affaires.actions.${cle}`) })}
                    >
                      <Icone />
                    </button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
