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
  const [statut, setStatut] = useState<'tous' | 'actif' | 'archivee'>('tous');
  const texte = recherche.trim().toLowerCase();
  const visibles = (donnees ?? []).filter(
    (p) =>
      `${p.prenom} ${p.nom} ${p.cin ?? ''}`.toLowerCase().includes(texte) &&
      (statut === 'tous' || (statut === 'actif') === p.actif),
  );

  return (
    <Ecran titre={t('app.personnes')} erreur={erreur}>
      <div className="rangee">
        <ChampRecherche texte={t('app.indicePersonne')} valeur={recherche} onChange={setRecherche} />
        <div className="saisie">
          <select
            aria-label={t('app.statutPersonne')}
            value={statut}
            onChange={(e) => setStatut(e.target.value as typeof statut)}
          >
            <option value="tous">{t('app.toutesPersonnes')}</option>
            <option value="actif">{t('app.personneActive')}</option>
            <option value="archivee">{t('app.personneArchivee')}</option>
          </select>
        </div>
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
              <th>{t('app.statutPersonne')}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/personnes/${p.id}`}>{p.type === 'MORALE' ? p.nom : `${p.prenom} ${p.nom}`}</Link></td>
                <td><bdi>{p.cin ?? '—'}</bdi></td>
                <td><bdi dir="ltr">{p.telephone ?? '—'}</bdi></td>
                <td><bdi>{p.email ?? '—'}</bdi></td>
                <td>
                  <span className={p.actif ? 'pastille pastille--OUVERTE' : 'pastille'}>
                    {t(p.actif ? 'app.personneActive' : 'app.personneArchivee')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {donnees && visibles.length === 0 && <p>{t('app.aucun')}</p>}
      </section>
    </Ecran>
  );
}
