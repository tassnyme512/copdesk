import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listerPersonnes, type Personne } from '@/services/personnesService';

export function PagePersonnes() {
  const { t } = useTranslation();
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    listerPersonnes()
      .then(setPersonnes)
      .catch(() => setErreur(true));
  }, []);

  if (erreur) return <p role="alert">{t('personnes.erreur')}</p>;

  return (
    <main>
      <h1>{t('personnes.titre')}</h1>
      {personnes.length === 0 ? (
        <p>{t('personnes.vide')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('personnes.nom')}</th>
              <th>{t('personnes.prenom')}</th>
              <th>{t('personnes.cin')}</th>
              <th>{t('personnes.telephone')}</th>
            </tr>
          </thead>
          <tbody>
            {personnes.map((p) => (
              <tr key={p.id}>
                <td>{p.nom}</td>
                <td>{p.prenom}</td>
                <td>{p.cin ?? '—'}</td>
                <td>{p.telephone ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}