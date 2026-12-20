import { useTranslation } from 'react-i18next';
import { TableauDemandes } from './TableauDemandes';
import { DEMANDES_RECUES } from './donneesExemple';

/** Demandes reçues des autres commissariats (données d'exemple, tâche 5.6). */
export function PageDemandesRecues() {
  const { t } = useTranslation();

  return (
    <main style={{ padding: '2rem' }}>
      <h1>{t('cooperation.recues.titre')}</h1>
      <p>{t('cooperation.recues.sousTitre')}</p>
      <TableauDemandes demandes={DEMANDES_RECUES} />
      <p style={{ color: 'var(--texte-discret)' }}>{t('cooperation.donneesExemple')}</p>
    </main>
  );
}
