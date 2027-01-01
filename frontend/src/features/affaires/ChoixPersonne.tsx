import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Personne } from '@/services/personnesService';
import { Bouton, ChampRecherche } from '@/shared/ui';

/** Au-delà, on demande de préciser la recherche. */
const MAX_RESULTATS = 6;

const nomComplet = (p: Personne) => (p.type === 'MORALE' ? p.nom : `${p.prenom} ${p.nom}`);

interface ChoixPersonneProps {
  personnes: Personne[];
  /** Les numéros des personnes déjà liées à l'affaire. */
  dejaLiees: number[];
  choisie: Personne | null;
  onChoisir: (personne: Personne | null) => void;
}

/** Cherche une personne de la base par son nom ou son CIN, puis la choisit. */
export function ChoixPersonne({ personnes, dejaLiees, choisie, onChoisir }: ChoixPersonneProps) {
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');

  if (choisie) {
    return (
      <div className="af-carte af-carte--choisie">
        <Identite personne={choisie} />
        <Bouton variante="secondaire" onClick={() => onChoisir(null)}>
          {t('affaires.lierPersonne.changer')}
        </Bouton>
      </div>
    );
  }

  const texte = recherche.trim().toLowerCase();
  const trouvees =
    texte === ''
      ? []
      : personnes.filter((p) => `${p.prenom} ${p.nom} ${p.prenom} ${p.cin ?? ''}`.toLowerCase().includes(texte));

  return (
    <>
      <ChampRecherche texte={t('app.indicePersonne')} valeur={recherche} onChange={setRecherche} autoFocus />
      <ul className="af-liste">
        {trouvees.slice(0, MAX_RESULTATS).map((p) => {
          const liee = dejaLiees.includes(p.id);
          return (
            <li key={p.id}>
              <button type="button" className="af-carte af-resultat" disabled={liee || !p.actif} onClick={() => onChoisir(p)}>
                <Identite personne={p} />
                {liee && <span className="af-discret">{t('affaires.lierPersonne.dejaLiee')}</span>}
                {!liee && !p.actif && <span className="af-discret">{t('affaires.lierPersonne.archivee')}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="af-discret" role="status">
        {texte === '' && t('affaires.lierPersonne.saisir')}
        {texte !== '' && trouvees.length === 0 && t('affaires.lierPersonne.aucune')}
        {trouvees.length > MAX_RESULTATS &&
          t('affaires.lierPersonne.autres', { n: trouvees.length - MAX_RESULTATS })}
      </p>
    </>
  );
}

function Identite({ personne }: { personne: Personne }) {
  const { t } = useTranslation();
  return (
    <div>
      <strong>
        <bdi>{nomComplet(personne)}</bdi>
      </strong>
      <small>
        {t('app.cin')} : <bdi>{personne.cin ?? '—'}</bdi>
      </small>
    </div>
  );
}
