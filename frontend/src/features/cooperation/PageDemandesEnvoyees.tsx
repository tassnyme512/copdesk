import { useTranslation } from 'react-i18next';
import { TableauDemandes } from './TableauDemandes';
import { DEMANDES_ENVOYEES } from './donneesExemple';

/** Demandes envoyées aux autres commissariats (données d'exemple, tâche 5.6). */
export function PageDemandesEnvoyees() {
  const { t } = useTranslation();

  return (
    <main style={{ padding: '2rem' }}>
      <h1>{t('cooperation.envoyees.titre')}</h1>
      <p>{t('cooperation.envoyees.sousTitre')}</p>
      <TableauDemandes demandes={DEMANDES_ENVOYEES} />
      <p style={{ color: 'var(--texte-discret)' }}>{t('cooperation.donneesExemple')}</p>
    </main>
  );
}
