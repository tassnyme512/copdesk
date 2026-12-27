import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { archiverAffaire, listerAffaires } from '@/services/affairesService';
import type { Affaire } from '@/services/affairesService';
import { useAuth } from '@/shared/auth';
import { STATUTS_AFFAIRE } from '@/shared/constants/enums';
import type { StatutAffaire } from '@/shared/constants/enums';
import { FenetreConfirmation } from '@/shared/ui';
import { Cadre } from './Cadre';
import { IconeChevron, IconeRecherche } from './Icones';
import { TableauAffaires } from './TableauAffaires';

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

/** Les affaires que l'utilisateur connecté a le droit de voir : le backend fait le tri. */
export function PageAffaires() {
  const { t, i18n } = useTranslation();
  const role = useAuth().utilisateur?.role;
  const langue = i18n.resolvedLanguage === 'ar' ? 'ar' : 'fr';

  const [affaires, setAffaires] = useState<Affaire[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  /** L'affaire qui attend une confirmation avant d'être archivée. */
  const [aArchiver, setAArchiver] = useState<Affaire | null>(null);

  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState<StatutAffaire | ''>('');
  const [departement, setDepartement] = useState('');
  const [page, setPage] = useState(1);

  // Demande les affaires au backend, une seule fois, à l'ouverture de la page
  useEffect(() => {
    listerAffaires()
      .then(setAffaires)
      .catch(() => setErreur(true))
      .finally(() => setChargement(false));
  }, []);

  const archiver = () => {
    if (!aArchiver) return;
    archiverAffaire(aArchiver.id)
      .then(() => listerAffaires())
      .then(setAffaires)
      .catch(() => setErreur(true))
      .finally(() => setAArchiver(null));
  };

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
    <Cadre
      titre={t(role === 'CHEF_DEPARTEMENT' ? 'affaires.titreDepartement' : role === 'OFFICIER' ? 'affaires.titre' : 'affaires.titreToutes')}
      sousTitre={t('affaires.sousTitre')}
      boutons={
        role === 'CHEF_DEPARTEMENT' && (
          <Link to="/affaires/nouvelle" className="af-bouton af-bouton--or">
            {t('affaires.nouvelle.titre')}
          </Link>
        )
      }
    >
      <div className="af-outils">
        <nav className="af-onglets" aria-label={t('affaires.onglets')}>
          <Link to="/affaires" className="af-onglet" aria-current="page">
            {t('affaires.ongletAffaires', { n: affaires.length })}
          </Link>
          {(role === 'OFFICIER' || role === 'CHEF_DEPARTEMENT') && (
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
            <TableauAffaires
              affaires={visibles}
              avecOfficiers={role === 'CHEF_DEPARTEMENT'}
              onArchiver={role === 'OFFICIER' || role === 'CHEF_DEPARTEMENT' ? setAArchiver : undefined}
            />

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

      <FenetreConfirmation
        ouverte={aArchiver !== null}
        texte={t('affaires.archivage.confirmation', { reference: aArchiver?.reference })}
        onConfirmer={archiver}
        onAnnuler={() => setAArchiver(null)}
      />
    </Cadre>
  );
}
