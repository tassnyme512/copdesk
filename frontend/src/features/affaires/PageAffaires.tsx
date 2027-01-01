import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { archiverAffaire, pageAffaires } from '@/services/affairesService';
import type { Affaire, PageAffaires as Resultat } from '@/services/affairesService';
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

/** Les affaires que l'utilisateur connecté a le droit de voir : la base trie, filtre et pagine. */
export function PageAffaires() {
  const { t, i18n } = useTranslation();
  const role = useAuth().utilisateur?.role;
  const langue = i18n.resolvedLanguage === 'ar' ? 'ar' : 'fr';

  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  /** L'affaire qui attend une confirmation avant d'être archivée. */
  const [aArchiver, setAArchiver] = useState<Affaire | null>(null);

  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState<StatutAffaire | ''>('');
  const [departement, setDepartement] = useState('');
  const [page, setPage] = useState(1);
  /** Change après chaque archivage, pour recharger la page. */
  const [version, setVersion] = useState(0);

  // Demande la page au serveur à chaque changement de filtre ; la recherche attend la fin de la frappe.
  useEffect(() => {
    let annule = false;
    const minuteur = setTimeout(() => {
      pageAffaires({ page, taille: TAILLE_PAGE, recherche, statut, departement })
        .then((r) => {
          if (!annule) {
            setResultat(r);
            setErreur(false);
          }
        })
        .catch(() => !annule && setErreur(true))
        .finally(() => !annule && setChargement(false));
    }, recherche ? 300 : 0);
    return () => {
      annule = true;
      clearTimeout(minuteur);
    };
  }, [page, recherche, statut, departement, version]);

  const archiver = () => {
    if (!aArchiver) return;
    archiverAffaire(aArchiver.id)
      .then(() => setVersion((v) => v + 1))
      .catch(() => setErreur(true))
      .finally(() => setAArchiver(null));
  };

  const affaires = resultat?.affaires ?? [];
  const departements = resultat?.departements ?? [];
  const compter = (cle: StatutAffaire | 'TOUS') => resultat?.compteurs[cle] ?? 0;

  /** Changer un filtre ramène toujours à la première page. */
  const filtrer = (changer: () => void) => {
    changer();
    setPage(1);
  };

  const total = resultat?.total ?? 0;
  const nbPages = Math.max(1, Math.ceil(total / TAILLE_PAGE));
  const debut = (page - 1) * TAILLE_PAGE;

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
            {t('affaires.ongletAffaires', { n: compter('TOUS') })}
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
          {t('affaires.filtres.tous')} {compter('TOUS')}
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
            {t(`statuts.${s}`)} {compter(s)}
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
              affaires={affaires}
              avecOfficiers={role === 'CHEF_DEPARTEMENT'}
              onArchiver={role === 'OFFICIER' || role === 'CHEF_DEPARTEMENT' ? setAArchiver : undefined}
            />

            <div className="af-pied">
              <p role="status">
                {t('affaires.affichage', {
                  debut: total === 0 ? 0 : debut + 1,
                  fin: debut + affaires.length,
                  total,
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
