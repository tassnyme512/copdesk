import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { STATUTS_AFFAIRE } from '@/shared/constants/enums';
import type { StatutAffaire } from '@/shared/constants/enums';
import { BarreNavigation } from '@/shared/ui';
import { AFFAIRES_EXEMPLE, CATEGORIES } from './donneesExemple';
import type { CategorieAffaire } from './donneesExemple';
import { IconeChevron, IconeRecherche } from './Icones';
import { TableauAffaires } from './TableauAffaires';
import './affaires.css';

const TAILLE_PAGE = 7;

/** Les départements présents dans la liste, sans doublon. */
const DEPARTEMENTS = [...new Map(AFFAIRES_EXEMPLE.map((a) => [a.departement.fr, a.departement])).values()];

interface FiltreProps {
  className: string;
  libelle: string;
  valeur: string;
  onChange: (valeur: string) => void;
  children: ReactNode;
}

function Filtre({ className, libelle, valeur, onChange, children }: FiltreProps) {
  return (
    <div className={`af-saisie af-filtre ${className}`}>
      <select aria-label={libelle} value={valeur} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <IconeChevron />
    </div>
  );
}

/** Mes affaires : la liste d'un officier (données d'exemple, tâche 3.1). */
export function PageAffaires() {
  const { t, i18n } = useTranslation();
  const langue = i18n.resolvedLanguage === 'ar' ? 'ar' : 'fr';

  const [recherche, setRecherche] = useState('');
  const [categorie, setCategorie] = useState<CategorieAffaire | ''>('');
  const [statut, setStatut] = useState<StatutAffaire | ''>('');
  const [departement, setDepartement] = useState('');
  const [page, setPage] = useState(1);

  /** Changer un filtre ramène toujours à la première page. */
  const filtrer = (changer: () => void) => {
    changer();
    setPage(1);
  };

  const texte = recherche.trim().toLowerCase();
  const filtrees = AFFAIRES_EXEMPLE.filter(
    (a) =>
      (a.reference.toLowerCase().includes(texte) || a.description[langue].toLowerCase().includes(texte)) &&
      (categorie === '' || a.categorie === categorie) &&
      (statut === '' || a.statut === statut) &&
      (departement === '' || a.departement.fr === departement),
  );

  const nbPages = Math.max(1, Math.ceil(filtrees.length / TAILLE_PAGE));
  const debut = (page - 1) * TAILLE_PAGE;
  const visibles = filtrees.slice(debut, debut + TAILLE_PAGE);

  return (
    <div className="af-page">
      <div className="af-barre-lumineuse" aria-hidden="true" />
      <div className="af-conteneur">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />

        <main>
          <h1 className="af-titre">{t('affaires.titre')}</h1>
          <p className="af-sous-titre">{t('affaires.sousTitre')}</p>

          <div className="af-outils">
            <nav className="af-onglets" aria-label={t('affaires.onglets')}>
              <Link to="/affaires" className="af-onglet" aria-current="page">
                {t('affaires.ongletAffaires', { n: AFFAIRES_EXEMPLE.length })}
              </Link>
              <Link to="/personnes" className="af-onglet">
                {t('affaires.ongletPersonnes')}
              </Link>
            </nav>

            <div className="af-saisie af-recherche">
              <IconeRecherche />
              <input
                type="search"
                placeholder={t('affaires.recherche')}
                aria-label={t('affaires.recherche')}
                value={recherche}
                onChange={(e) => filtrer(() => setRecherche(e.target.value))}
              />
            </div>

            <Filtre
              className="af-filtre--categorie"
              libelle={t('affaires.colonnes.categorie')}
              valeur={categorie}
              onChange={(v) => filtrer(() => setCategorie(v as CategorieAffaire | ''))}
            >
              <option value="">{t('affaires.filtres.categorie')}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`affaires.categories.${c}`)}
                </option>
              ))}
            </Filtre>

            <Filtre
              className="af-filtre--statut"
              libelle={t('affaires.colonnes.statut')}
              valeur={statut}
              onChange={(v) => filtrer(() => setStatut(v as StatutAffaire | ''))}
            >
              <option value="">{t('affaires.filtres.statut')}</option>
              {STATUTS_AFFAIRE.map((s) => (
                <option key={s} value={s}>
                  {t(`statuts.${s}`)}
                </option>
              ))}
            </Filtre>

            <Filtre
              className="af-filtre--departement"
              libelle={t('affaires.colonnes.departement')}
              valeur={departement}
              onChange={(v) => filtrer(() => setDepartement(v))}
            >
              <option value="">{t('affaires.filtres.departement')}</option>
              {DEPARTEMENTS.map((d) => (
                <option key={d.fr} value={d.fr}>
                  {d[langue]}
                </option>
              ))}
            </Filtre>
          </div>

          <div className="af-puces" role="group" aria-label={t('affaires.colonnes.statut')}>
            <button
              type="button"
              className="af-puce"
              aria-pressed={statut === ''}
              onClick={() => filtrer(() => setStatut(''))}
            >
              {t('affaires.filtres.tous')} {AFFAIRES_EXEMPLE.length}
            </button>
            {STATUTS_AFFAIRE.map((s) => (
              <button
                key={s}
                type="button"
                className="af-puce"
                aria-pressed={statut === s}
                onClick={() => filtrer(() => setStatut(s))}
              >
                {/* « pastille--… » donne au point la même couleur que PastilleStatut */}
                <span className={`af-point pastille--${s}`} aria-hidden="true" />
                {t(`statuts.${s}`)} {AFFAIRES_EXEMPLE.filter((a) => a.statut === s).length}
              </button>
            ))}
          </div>

          <section className="af-panneau" aria-label={t('affaires.titre')}>
            <TableauAffaires affaires={visibles} />

            <div className="af-pied">
              <p role="status">
                {t('affaires.affichage', {
                  debut: filtrees.length === 0 ? 0 : debut + 1,
                  fin: debut + visibles.length,
                  total: filtrees.length,
                })}
              </p>
              <nav className="af-pagination" aria-label={t('affaires.pagination.titre')}>
                <button
                  type="button"
                  aria-label={t('affaires.pagination.precedente')}
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  {langue === 'ar' ? '›' : '‹'}
                </button>
                {Array.from({ length: nbPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={n === page ? 'page' : undefined}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label={t('affaires.pagination.suivante')}
                  disabled={page === nbPages}
                  onClick={() => setPage(page + 1)}
                >
                  {langue === 'ar' ? '‹' : '›'}
                </button>
              </nav>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
