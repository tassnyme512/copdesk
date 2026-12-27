import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useAuth } from '@/shared/auth';
import { creerAffaire, listerAffaires } from '@/services/affairesService';
import type { Affaire } from '@/services/affairesService';
import { STATUTS_AFFAIRE } from '@/shared/constants/enums';
import type { StatutAffaire } from '@/shared/constants/enums';
import { CadrePage, Bouton } from '@/shared/ui';
import '@/shared/ui/ecrans.css';
import { IconeChevron, IconeRecherche } from './Icones';
import { TableauAffaires } from './TableauAffaires';
import './affaires.css';

const TAILLE_PAGE = 7;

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

/** Mes affaires : la liste des affaires de la base. */
export function PageAffaires() {
  const { t, i18n } = useTranslation();
  const langue = i18n.resolvedLanguage === 'ar' ? 'ar' : 'fr';

  const [affaires, setAffaires] = useState<Affaire[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState<StatutAffaire | ''>('');
  const [departement, setDepartement] = useState('');
  const [page, setPage] = useState(1);
  const { utilisateur } = useAuth();
  const [objet, setObjet] = useState('');
  const [refus, setRefus] = useState('');

  const creer = async () => {
    try {
      const nouvelle = await creerAffaire(objet);
      setAffaires((liste) => [nouvelle, ...liste]);
      setObjet('');
      setRefus('');
    } catch (e) {
      setRefus((e as Error).message);
    }
  };

  // Demande les affaires au backend, une seule fois, à l'ouverture de la page
  useEffect(() => {
    listerAffaires()
      .then(setAffaires)
      .catch(() => setErreur(true))
      .finally(() => setChargement(false));
  }, []);

  /** Les départements présents dans la liste, sans doublon ni valeur vide. */
  const departements = [...new Set(affaires.map((a) => a.departement))].filter((d) => d !== null);

  /** Changer un filtre ramène toujours à la première page. */
  const filtrer = (changer: () => void) => {
    changer();
    setPage(1);
  };

  const texte = recherche.trim().toLowerCase();
  const filtrees = affaires.filter(
    (a) =>
      (a.reference.toLowerCase().includes(texte) || a.description.toLowerCase().includes(texte)) &&
      (statut === '' || a.statut === statut) &&
      (departement === '' || a.departement === departement),
  );

  const nbPages = Math.max(1, Math.ceil(filtrees.length / TAILLE_PAGE));
  const debut = (page - 1) * TAILLE_PAGE;
  const visibles = filtrees.slice(debut, debut + TAILLE_PAGE);

  return (
    <CadrePage>
    <div className="af-page">
      <div className="af-conteneur">

        <main>
          <h1 className="af-titre">{t('affaires.titre')}</h1>
          <p className="af-sous-titre">{t('affaires.sousTitre')}</p>

          {utilisateur?.role === 'CHEF_DEPARTEMENT' && (
            <form
              className="rangee"
              onSubmit={(e) => {
                e.preventDefault();
                void creer();
              }}
            >
              <label className="saisie">
                {t('app.nouvelleAffaire')}
                <input placeholder={t('app.indiceAffaire')} value={objet} required maxLength={2000} onChange={(e) => setObjet(e.target.value)} />
              </label>
              <Bouton type="submit">{t('app.creer')}</Bouton>
              {refus && <p role="alert" className="message-erreur">{refus}</p>}
            </form>
          )}

          <div className="af-outils">
            <nav className="af-onglets" aria-label={t('affaires.onglets')}>
              <Link to="/affaires" className="af-onglet" aria-current="page">
                {t('affaires.ongletAffaires', { n: affaires.length })}
              </Link>
              {(utilisateur?.role === 'OFFICIER' || utilisateur?.role === 'CHEF_DEPARTEMENT') && (
              <Link to="/personnes" className="af-onglet">
                {t('affaires.ongletPersonnes')}
              </Link>
              )}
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
              {departements.map((d) => (
                <option key={d} value={d}>
                  {d}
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
              {t('affaires.filtres.tous')} {affaires.length}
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
                {t(`statuts.${s}`)} {affaires.filter((a) => a.statut === s).length}
              </button>
            ))}
          </div>

          <section className="af-panneau" aria-label={t('affaires.titre')}>
            {chargement && <p className="af-message">{t('affaires.chargement')}</p>}
            {erreur && (
              <p className="af-message" role="alert">
                {t('affaires.erreur')}
              </p>
            )}
            {!chargement && !erreur && (
              <>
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
              </>
            )}
          </section>
        </main>
      </div>
    </div>
    </CadrePage>
  );
}
