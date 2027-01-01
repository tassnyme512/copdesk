import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { listerAffaires } from '@/services/affairesService';
import { listerPersonnes } from '@/services/personnesService';
import { ChampRecherche, Ecran } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

/** Recherche dans les affaires visibles et dans les personnes. */
export function PageRecherche() {
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(() => Promise.all([listerAffaires(), listerPersonnes()]));
  const [recherche, setRecherche] = useState('');
  const texte = recherche.trim().toLowerCase();
  const [affaires, personnes] = donnees ?? [[], []];
  const trouve = (s: string) => s.toLowerCase().includes(texte);
  const affairesTrouvees = affaires.filter((a) => trouve(`${a.reference} ${a.description}`));
  const personnesTrouvees = personnes.filter((p) => trouve(`${p.prenom} ${p.nom} ${p.cin ?? ''}`));

  return (
    <Ecran titre={t('menu.recherche')} erreur={erreur}>
      <div className="rangee">
        <ChampRecherche texte={t('app.indiceRecherche')} valeur={recherche} onChange={setRecherche} autoFocus />
      </div>
      {texte === '' ? (
        <p className="sous-titre aide">{t('app.aideRecherche')}</p>
      ) : (
        <>
          <section className="carte">
            <h2>{t('menu.affaires')}</h2>
            {affairesTrouvees.map((a) => (
              <p key={a.id}><Link to={`/affaires/${a.id}`}>{a.reference}</Link> · {a.description}</p>
            ))}
            {affairesTrouvees.length === 0 && <p>{t('app.aucun')}</p>}
          </section>
          <section className="carte">
            <h2>{t('menu.personnes')}</h2>
            {personnesTrouvees.map((p) => (
              <p key={p.id}><Link to={`/personnes/${p.id}`}>{p.prenom} {p.nom}</Link></p>
            ))}
            {personnesTrouvees.length === 0 && <p>{t('app.aucun')}</p>}
          </section>
        </>
      )}
    </Ecran>
  );
}
