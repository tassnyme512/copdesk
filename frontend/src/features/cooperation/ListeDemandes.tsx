import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Choix, Demande } from '@/services/cooperationService';
import { STATUTS_DEMANDE } from '@/shared/constants/enums';
import type { StatutDemande } from '@/shared/constants/enums';
import { CadrePage } from '@/shared/ui';
import { ChoixCommissariat } from './ChoixCommissariat';
import { IconeChevron, IconeRecherche } from './Icones';
import { OngletsCooperation } from './OngletsCooperation';
import { TableauDemandes } from './TableauDemandes';
import './cooperation.css';

const TAILLE_PAGE = 7;

interface ListeDemandesProps {
  page: 'recues' | 'envoyees';
  demandes: Demande[];
  chargement: boolean;
  erreur: boolean;
  commissariatId: number | null;
  onChangerCommissariat: (id: number) => void;
  onCommissariats?: (commissariats: Choix[]) => void;
  /** Bouton à droite du titre, affiché quand la liste est chargée. */
  bouton?: ReactNode;
  /** Boutons de chaque ligne du tableau. */
  actions?: (demande: Demande) => ReactNode;
  /** Messages, formulaire et fenêtres de la page. */
  children?: ReactNode;
}

/** Écran commun aux demandes reçues et envoyées, sur le modèle de « Mes affaires ». */
export function ListeDemandes({
  page,
  demandes,
  chargement,
  erreur,
  commissariatId,
  onChangerCommissariat,
  onCommissariats,
  bouton,
  actions,
  children,
}: ListeDemandesProps) {
  const { t } = useTranslation();

  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState<StatutDemande | ''>('');
  const [commissariat, setCommissariat] = useState('');
  const [numero, setNumero] = useState(1);
  const [serveurAbsent, setServeurAbsent] = useState(false);

  /** Changer un filtre ramène toujours à la première page. */
  const filtrer = (changer: () => void) => {
    changer();
    setNumero(1);
  };

  const enErreur = erreur || serveurAbsent;
  const enChargement = !enErreur && (chargement || commissariatId === null);

  const commissariats = [...new Set(demandes.map((d) => d.commissariat))];
  const texte = recherche.trim().toLowerCase();
  const filtrees = demandes.filter(
    (d) =>
      [d.reference, d.affaire, d.motif].some((v) => v.toLowerCase().includes(texte)) &&
      (statut === '' || d.statut === statut) &&
      (commissariat === '' || d.commissariat === commissariat),
  );

  const nbPages = Math.max(1, Math.ceil(filtrees.length / TAILLE_PAGE));
  const pageAffichee = Math.min(numero, nbPages);
  const debut = (pageAffichee - 1) * TAILLE_PAGE;
  const visibles = filtrees.slice(debut, debut + TAILLE_PAGE);

  return (
    // Provisoire : le rôle et la déconnexion viendront de la connexion (lot 1)
    <CadrePage role="CHEF_COMMISSARIAT" onDeconnexion={() => undefined}>
      <header className="cooperation__entete">
        <div>
          <h1>{t(`cooperation.${page}.titre`)}</h1>
          <p>{t(`cooperation.${page}.sousTitre`)}</p>
        </div>
        <div className="cooperation__entete-outils">
          <ChoixCommissariat
            commissariatId={commissariatId}
            onChanger={(id) => {
              filtrer(() => setCommissariat(''));
              onChangerCommissariat(id);
            }}
            onCharge={onCommissariats}
            onErreur={() => setServeurAbsent(true)}
          />
          {!enErreur && !enChargement && bouton}
        </div>
      </header>

      <div className="cooperation__outils">
        <OngletsCooperation nombre={demandes.length} />

        <div className="cooperation__saisie cooperation__recherche">
          <IconeRecherche />
          <input
            type="search"
            placeholder={t('cooperation.recherche')}
            aria-label={t('cooperation.recherche')}
            value={recherche}
            onChange={(e) => filtrer(() => setRecherche(e.target.value))}
          />
        </div>

        <div className="cooperation__saisie cooperation__filtre cooperation__filtre--statut">
          <select
            aria-label={t('cooperation.colonnes.statut')}
            value={statut}
            onChange={(e) => filtrer(() => setStatut(e.target.value as StatutDemande | ''))}
          >
            <option value="">{t('cooperation.filtres.statut')}</option>
            {STATUTS_DEMANDE.map((s) => (
              <option key={s} value={s}>
                {t(`statuts.${s}`)}
              </option>
            ))}
          </select>
          <IconeChevron />
        </div>

        <div className="cooperation__saisie cooperation__filtre cooperation__filtre--commissariat">
          <select
            aria-label={t('cooperation.colonnes.commissariat')}
            value={commissariat}
            onChange={(e) => filtrer(() => setCommissariat(e.target.value))}
          >
            <option value="">{t('cooperation.filtres.commissariat')}</option>
            {commissariats.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <IconeChevron />
        </div>
      </div>

      <div className="cooperation__puces" role="group" aria-label={t('cooperation.colonnes.statut')}>
        <button
          type="button"
          className="cooperation__puce"
          aria-pressed={statut === ''}
          onClick={() => filtrer(() => setStatut(''))}
        >
          {t('cooperation.filtres.tous')} {demandes.length}
        </button>
        {STATUTS_DEMANDE.map((s) => (
          <button
            key={s}
            type="button"
            className="cooperation__puce"
            aria-pressed={statut === s}
            onClick={() => filtrer(() => setStatut(s))}
          >
            {/* « pastille--… » donne au point la même couleur que PastilleStatut */}
            <span className={`cooperation__point pastille--${s}`} aria-hidden="true" />
            {t(`statuts.${s}`)} {demandes.filter((d) => d.statut === s).length}
          </button>
        ))}
      </div>

      {children}

      <section className="cooperation__panneau" aria-label={t(`cooperation.${page}.titre`)}>
        {enChargement && <p className="cooperation__note">{t('cooperation.chargement')}</p>}
        {enErreur && (
          <p className="cooperation__note" role="alert">
            {t('cooperation.erreur')}
          </p>
        )}
        {!enChargement && !enErreur && demandes.length === 0 && (
          <p className="cooperation__note">{t('cooperation.vide')}</p>
        )}
        {!enChargement && !enErreur && demandes.length > 0 && (
          <>
            <TableauDemandes demandes={visibles} actions={actions} />

            <div className="cooperation__pied">
              <p role="status">
                {t('cooperation.affichage', {
                  debut: filtrees.length === 0 ? 0 : debut + 1,
                  fin: debut + visibles.length,
                  total: filtrees.length,
                })}
              </p>
              {/* En arabe, le navigateur retourne lui-même ces flèches */}
              <nav className="cooperation__pagination" aria-label={t('cooperation.pagination.titre')}>
                <button
                  type="button"
                  aria-label={t('cooperation.pagination.precedente')}
                  disabled={pageAffichee === 1}
                  onClick={() => setNumero(pageAffichee - 1)}
                >
                  ‹
                </button>
                {Array.from({ length: nbPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={n === pageAffichee ? 'page' : undefined}
                    onClick={() => setNumero(n)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label={t('cooperation.pagination.suivante')}
                  disabled={pageAffichee === nbPages}
                  onClick={() => setNumero(pageAffichee + 1)}
                >
                  ›
                </button>
              </nav>
            </div>
          </>
        )}
      </section>
    </CadrePage>
  );
}
