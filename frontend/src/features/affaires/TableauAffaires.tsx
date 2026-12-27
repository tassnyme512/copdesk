import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Affaire } from '@/services/affairesService';
import { PastilleStatut } from '@/shared/ui';
import { afficherDate } from './dates';
import { IconeArchive, IconeCrayon, IconeOeil, IconePersonnes } from './Icones';

/** Les écrans derrière ces boutons n'existent pas encore : ils restent désactivés. */
const ACTIONS = [
  { cle: 'modifier', Icone: IconeCrayon },
  { cle: 'personnes', Icone: IconePersonnes }, // lot 4
] as const;
import { Link } from 'react-router';
import { IconeOeil } from './Icones';

interface TableauAffairesProps {
  affaires: Affaire[];
  /** Le chef voit les officiers à la place du département, qui est toujours le sien. */
  avecOfficiers: boolean;
  /** Absent si l'utilisateur n'a pas le droit d'archiver. */
  onArchiver?: (affaire: Affaire) => void;
}

export function TableauAffaires({ affaires, avecOfficiers, onArchiver }: TableauAffairesProps) {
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
            <th scope="col" className="af-col-departement">
              {t(avecOfficiers ? 'affaires.colonnes.officiers' : 'affaires.colonnes.departement')}
            </th>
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
                <Link to={`/affaires/${a.id}`}>
                  <bdi>{a.reference}</bdi>
                </Link>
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
                {avecOfficiers ? (
                  <bdi>{a.officiers.join(', ') || t('affaires.nonAffectee')}</bdi>
                ) : (
                  <bdi>{a.departement ?? '—'}</bdi>
                )}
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
                  {onArchiver && (
                    <button
                      type="button"
                      disabled={a.statut !== 'CLOTUREE'}
                      className="af-action af-action--archiver"
                      aria-label={`${t('affaires.actions.archiver')} ${a.reference}`}
                      title={t(a.statut === 'CLOTUREE' ? 'affaires.actions.archiver' : 'affaires.archivage.impossible')}
                      onClick={() => onArchiver(a)}
                    >
                      <IconeArchive />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
