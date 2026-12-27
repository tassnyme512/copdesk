import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { listerPersonnes } from '@/services/personnesService';
import { ChampRecherche, Ecran } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

export function PagePersonnes() {
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(listerPersonnes);
  const [recherche, setRecherche] = useState('');
  const texte = recherche.trim().toLowerCase();
  const visibles = (donnees ?? []).filter((p) => `${p.prenom} ${p.nom} ${p.cin ?? ''}`.toLowerCase().includes(texte));

  return (
    <Ecran titre={t('app.personnes')} erreur={erreur}>
      <div className="rangee">
        <ChampRecherche texte={t('app.indicePersonne')} valeur={recherche} onChange={setRecherche} />
        <Link className="bouton bouton--principal" to="/personnes/nouveau">{t('app.nouvellePersonne')}</Link>
      </div>
      <section className="carte">
        <table className="liste">
          <thead>
            <tr>
              <th>{t('app.nom')}</th>
              <th>{t('app.cin')}</th>
              <th>{t('app.telephone')}</th>
              <th>{t('app.email')}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/personnes/${p.id}`}>{p.type === 'MORALE' ? p.nom : `${p.prenom} ${p.nom}`}</Link></td>
                <td><bdi>{p.cin ?? '—'}</bdi></td>
                <td><bdi dir="ltr">{p.telephone ?? '—'}</bdi></td>
                <td><bdi>{p.email ?? '—'}</bdi></td>
              </tr>
            ))}
          </tbody>
        </table>
        {donnees && visibles.length === 0 && <p>{t('app.aucun')}</p>}
      </section>
    </Ecran>
  );
}
