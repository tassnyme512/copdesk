import { useTranslation } from 'react-i18next';
import { PastilleStatut } from '@/shared/ui';
import type { AffaireExemple } from './donneesExemple';
import { IconeArchive, IconeCrayon, IconeOeil, IconePersonnes } from './Icones';

/** Les écrans derrière ces boutons n'existent pas encore : ils restent désactivés. */
const ACTIONS = [
  { cle: 'voir', Icone: IconeOeil }, // tâche 3.4
  { cle: 'modifier', Icone: IconeCrayon },
  { cle: 'personnes', Icone: IconePersonnes }, // lot 4
  { cle: 'archiver', Icone: IconeArchive }, // tâche 3.12
] as const;

/** '2026-11-28' devient '28/11/2026'. */
const afficherDate = (date: string) => date.split('-').reverse().join('/');

interface TableauAffairesProps {
  affaires: AffaireExemple[];
}

export function TableauAffaires({ affaires }: TableauAffairesProps) {
  const { t, i18n } = useTranslation();
  const langue = i18n.resolvedLanguage === 'ar' ? 'ar' : 'fr';

  return (
    <div className="af-tableau-conteneur">
      <table className="af-tableau">
        <thead>
          <tr>
            <th scope="col" className="af-col-reference">{t('affaires.colonnes.reference')}</th>
            <th scope="col" className="af-col-description">{t('affaires.colonnes.description')}</th>
            <th scope="col" className="af-col-categorie">{t('affaires.colonnes.categorie')}</th>
            <th scope="col" className="af-col-statut">{t('affaires.colonnes.statut')}</th>
            <th scope="col" className="af-col-echeance">{t('affaires.colonnes.echeance')}</th>
            <th scope="col" className="af-col-departement">{t('affaires.colonnes.departement')}</th>
            <th scope="col" className="af-col-actions">{t('affaires.colonnes.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {affaires.length === 0 && (
            <tr>
              <td colSpan={7} className="af-vide">
                {t('affaires.vide')}
              </td>
            </tr>
          )}
          {affaires.map((a) => (
            <tr key={a.reference}>
              <td className="af-reference">
                <bdi>{a.reference}</bdi>
              </td>
              <td>{a.description[langue]}</td>
              <td className="af-discret">{t(`affaires.categories.${a.categorie}`)}</td>
              <td>
                <PastilleStatut statut={a.statut} />
              </td>
              <td className={a.enRetard ? 'af-date af-retard' : 'af-date'}>
                <time dateTime={a.echeance} dir="ltr" title={a.enRetard ? t('affaires.enRetard') : undefined}>
                  {afficherDate(a.echeance)}
                </time>
              </td>
              <td>{a.departement[langue]}</td>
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
