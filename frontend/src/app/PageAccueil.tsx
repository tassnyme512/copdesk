import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { verifierServeur } from '@/services/santeService';

/** Page provisoire : vérifie que le frontend et le backend communiquent. */
export function PageAccueil() {
  const { t, i18n } = useTranslation();
  const [etat, setEtat] = useState<'attente' | 'ok' | 'erreur'>('attente');

  useEffect(() => {
    verifierServeur()
      .then(() => setEtat('ok'))
      .catch(() => setEtat('erreur'));
  }, []);

  return (
    <main className="accueil">
      <h1>CopDesk</h1>
      <p>{t('accueil.sousTitre')}</p>
      <p role="status">{t(`accueil.serveur.${etat}`)}</p>
      <button type="button" onClick={() => void i18n.changeLanguage('fr')}>
        Français
      </button>{' '}
      <button type="button" lang="ar" onClick={() => void i18n.changeLanguage('ar')}>
        العربية
      </button>
    </main>
  );
}
