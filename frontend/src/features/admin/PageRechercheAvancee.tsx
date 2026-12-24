import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BarreNavigation, Bouton, Champ } from '@/shared/ui';
import {
  AFFAIRES_RECHERCHE,
  AGENTS,
  DEPARTEMENTS,
  PRIORITES,
  STATUTS_DOSSIER,
  TYPES_AFFAIRE,
  type AffaireRecherche,
} from './donneesAdmin';
import './admin.css';

interface Filtres {
  reference: string;
  intitule: string;
  type: string;
  nomPersonne: string;
  statut: string;
  departement: string;
  agent: string;
  dateDebut: string;
  dateFin: string;
  priorite: string;
}

const VIDES: Filtres = {
  reference: '',
  intitule: '',
  type: '',
  nomPersonne: '',
  statut: '',
  departement: '',
  agent: '',
  dateDebut: '',
  dateFin: '',
  priorite: '',
};

type Evenement = { target: { value: string } };

function contient(texte: string, motif: string) {
  return motif.trim() === '' || texte.toLowerCase().includes(motif.trim().toLowerCase());
}

// Le critère « nom de la personne » n'est pas encore appliqué : il dépend du lot 3.
function correspond(a: AffaireRecherche, f: Filtres) {
  return (
    contient(a.reference, f.reference) &&
    contient(a.intitule, f.intitule) &&
    (!f.type || a.type === f.type) &&
    (!f.statut || a.statut === f.statut) &&
    (!f.departement || a.departement === f.departement) &&
    (!f.agent || a.responsable === f.agent) &&
    (!f.priorite || a.priorite === f.priorite) &&
    (!f.dateDebut || a.date >= f.dateDebut) &&
    (!f.dateFin || a.date <= f.dateFin)
  );
}

function ChampListe({
  titre,
  valeur,
  onChange,
  children,
}: {
  titre: string;
  valeur: string;
  onChange: (e: Evenement) => void;
  children: ReactNode;
}) {
  return (
    <label className="ad-bloc">
      <span className="ad-label">{titre}</span>
      <select className="ad-champ" value={valeur} onChange={onChange}>
        {children}
      </select>
    </label>
  );
}

function IconeOeil() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function PageRechercheAvancee() {
  const { t, i18n } = useTranslation();
  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';
  const locale = langue === 'ar' ? 'ar-TN' : 'fr-FR';

  // saisie : ce que l'utilisateur tape ; appliques : les critères utilisés après « Rechercher »
  const [saisie, setSaisie] = useState<Filtres>(VIDES);
  const [appliques, setAppliques] = useState<Filtres>(VIDES);

  const resultats = useMemo(() => AFFAIRES_RECHERCHE.filter((a) => correspond(a, appliques)), [appliques]);

  const maj = (cle: keyof Filtres) => (e: Evenement) => setSaisie((s) => ({ ...s, [cle]: e.target.value }));

  function rechercher(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAppliques(saisie);
  }

  function reinitialiser() {
    setSaisie(VIDES);
    setAppliques(VIDES);
  }

  const dateAffichee = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale);

  return (
    <div className="ad-page" lang={langue} dir={sens}>
      <div className="ad-barre-decor" aria-hidden="true" />

      <div className="ad-conteneur">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="ADMINISTRATEUR" onDeconnexion={() => undefined} />

        <div className="ad-entete">
          <div>
            <p className="ad-fil">{t('recherche.fil')}</p>
            <h1 className="ad-titre">{t('recherche.titre')}</h1>
            <p className="ad-sous-titre">{t('recherche.sousTitre')}</p>
          </div>
          <Bouton variante="secondaire" className="ad-bouton-lien">
            {t('recherche.registre')}
          </Bouton>
        </div>

        <form className="ad-carte ad-criteres" onSubmit={rechercher} noValidate>
          <h2 className="ad-carte-titre">{t('recherche.criteres')}</h2>
          <p className="ad-carte-sous">{t('recherche.criteresAide')}</p>

          <div className="ad-grille-criteres">
            <Champ titre={t('recherche.reference')} value={saisie.reference} onChange={maj('reference')} placeholder="DOS-2026-0842" />
            <Champ titre={t('recherche.intitule')} value={saisie.intitule} onChange={maj('intitule')} />
            <ChampListe titre={t('recherche.type')} valeur={saisie.type} onChange={maj('type')}>
              <option value="">{t('recherche.tous')}</option>
              {TYPES_AFFAIRE.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </ChampListe>

            <div className="ad-bloc">
              <Champ titre={t('recherche.nomPersonne')} value={saisie.nomPersonne} onChange={maj('nomPersonne')} />
              <p className="ad-aide">{t('recherche.nomPersonneAide')}</p>
            </div>
            <ChampListe titre={t('recherche.statut')} valeur={saisie.statut} onChange={maj('statut')}>
              <option value="">{t('recherche.tous')}</option>
              {STATUTS_DOSSIER.map((s) => (
                <option key={s} value={s}>
                  {t(`statutsDossier.${s}`)}
                </option>
              ))}
            </ChampListe>
            <ChampListe titre={t('recherche.departement')} valeur={saisie.departement} onChange={maj('departement')}>
              <option value="">{t('recherche.tous')}</option>
              {DEPARTEMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </ChampListe>

            <ChampListe titre={t('recherche.agent')} valeur={saisie.agent} onChange={maj('agent')}>
              <option value="">{t('recherche.tous')}</option>
              {AGENTS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </ChampListe>
            <div className="ad-bloc">
              <span className="ad-label">{t('recherche.periode')}</span>
              <div className="ad-periode">
                <input
                  type="date"
                  className="ad-champ"
                  aria-label={t('recherche.periodeDu')}
                  value={saisie.dateDebut}
                  onChange={maj('dateDebut')}
                />
                <input
                  type="date"
                  className="ad-champ"
                  aria-label={t('recherche.periodeAu')}
                  value={saisie.dateFin}
                  onChange={maj('dateFin')}
                />
              </div>
            </div>
            <ChampListe titre={t('recherche.priorite')} valeur={saisie.priorite} onChange={maj('priorite')}>
              <option value="">{t('recherche.tous')}</option>
              {PRIORITES.map((p) => (
                <option key={p} value={p}>
                  {t(`recherche.priorites.${p}`)}
                </option>
              ))}
            </ChampListe>
          </div>

          <div className="ad-actions-criteres">
            <Bouton variante="secondaire" onClick={reinitialiser}>
              {t('recherche.reinitialiser')}
            </Bouton>
            <Bouton type="submit" className="ad-bouton-or">
              {t('recherche.rechercher')}
            </Bouton>
          </div>
        </form>

        <section className="ad-carte">
          <h2 className="ad-carte-titre">{t('recherche.resultats')}</h2>
          <p className="ad-carte-sous">{t('recherche.nbResultats', { n: resultats.length })}</p>
          <div className="ad-tableau-conteneur">
            <table className="ad-tableau">
              <thead>
                <tr>
                  <th scope="col">{t('recherche.reference')}</th>
                  <th scope="col">{t('recherche.intitule')}</th>
                  <th scope="col">{t('recherche.departement')}</th>
                  <th scope="col">{t('recherche.responsable')}</th>
                  <th scope="col">{t('recherche.date')}</th>
                  <th scope="col">{t('recherche.statut')}</th>
                  <th scope="col">{t('recherche.priorite')}</th>
                  <th scope="col">{t('recherche.action')}</th>
                </tr>
              </thead>
              <tbody>
                {resultats.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="ad-vide">
                      {t('recherche.vide')}
                    </td>
                  </tr>
                ) : (
                  resultats.map((a) => (
                    <tr key={a.reference}>
                      <td>
                        <span dir="ltr" className="ad-ref">{a.reference}</span>
                      </td>
                      <td>{a.intitule}</td>
                      <td className="ad-secondaire">{a.departement}</td>
                      <td className="ad-or">{a.responsable}</td>
                      <td className="ad-secondaire">{dateAffichee(a.date)}</td>
                      <td>
                        <span className="ad-pastille" data-statut={a.statut}>
                          {t(`statutsDossier.${a.statut}`)}
                        </span>
                      </td>
                      <td className="ad-secondaire">{t(`recherche.priorites.${a.priorite}`)}</td>
                      <td>
                        <button type="button" className="ad-btn-icone" aria-label={t('recherche.voir')}>
                          <IconeOeil />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}