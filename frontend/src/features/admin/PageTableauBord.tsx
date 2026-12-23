import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BarreNavigation, Bouton } from '@/shared/ui';
import { ACTIVITE_7_JOURS, ACTIVITE_RECENTE, INDICATEURS, PAR_DEPARTEMENT, REPARTITION, VIGILANCE } from './donneesAdmin';
import './admin.css';

const LARGEUR_GRAPHE = 560;
const HAUTEUR_GRAPHE = 160;
const RAYON_DONUT = 60;
const CIRCONFERENCE = 2 * Math.PI * RAYON_DONUT;

export function PageTableauBord() {
  const { t, i18n } = useTranslation();
  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';
  const locale = langue === 'ar' ? 'ar-TN' : 'fr-FR';
  const nombre = (valeur: number) => valeur.toLocaleString(locale);

  // Les 7 derniers jours, avec un libellé selon la langue
  const jours = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    return ACTIVITE_7_JOURS.map((valeur, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (ACTIVITE_7_JOURS.length - 1 - i));
      return { valeur, libelle: format.format(date) };
    });
  }, [locale]);

  const maxActivite = Math.max(...ACTIVITE_7_JOURS);
  const pointsActivite = jours
    .map((j, i) => {
      const x = (i * LARGEUR_GRAPHE) / (jours.length - 1);
      const y = HAUTEUR_GRAPHE - (j.valeur / maxActivite) * HAUTEUR_GRAPHE * 0.9;
      return `${x},${y}`;
    })
    .join(' ');

  const total = REPARTITION.clotures + REPARTITION.enCours + REPARTITION.enAttente;
  const partClotures = (REPARTITION.clotures / total) * CIRCONFERENCE;
  const pourcentageClotures = ((REPARTITION.clotures / total) * 100).toFixed(1);
  const maxDepartement = Math.max(...PAR_DEPARTEMENT.map((d) => d.volume));

  const kpis = [
    { cle: 'dossiers', valeur: nombre(INDICATEURS.dossiers), sous: t('statistiques.dossiersSous', { n: INDICATEURS.dossiersEvolution.toLocaleString(locale) }), alerte: false },
    { cle: 'enquetes', valeur: nombre(INDICATEURS.enquetes), sous: t('statistiques.enquetesSous', { n: INDICATEURS.enquetesSemaine }), alerte: false },
    { cle: 'agents', valeur: nombre(INDICATEURS.agents), sous: t('statistiques.agentsSous', { n: INDICATEURS.agentsEnregistres }), alerte: false },
    { cle: 'gardes', valeur: nombre(INDICATEURS.gardesAVue), sous: t('statistiques.gardesSous', { n: INDICATEURS.gardesAlertes }), alerte: true },
  ];

  const legende = [
    { cle: 'clotures', couleur: '#3D8BFF', valeur: REPARTITION.clotures },
    { cle: 'enCours', couleur: '#D9B13B', valeur: REPARTITION.enCours },
    { cle: 'enAttente', couleur: '#B5C2D8', valeur: REPARTITION.enAttente },
  ];

  return (
    <div className="ad-page" lang={langue} dir={sens}>
      <div className="ad-barre-decor" aria-hidden="true" />

      <div className="ad-conteneur">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="ADMINISTRATEUR" onDeconnexion={() => undefined} />

        <div className="ad-entete">
          <div>
            <p className="ad-fil">{t('statistiques.fil')}</p>
            <h1 className="ad-titre">{t('statistiques.titre')}</h1>
            <p className="ad-sous-titre">{t('statistiques.sousTitre')}</p>
          </div>
        </div>

        <div className="ad-kpis">
          {kpis.map((k) => (
            <section key={k.cle} className={`ad-carte ad-kpi${k.alerte ? ' ad-kpi-alerte' : ''}`}>
              <p className="ad-carte-sous">{t(`statistiques.${k.cle}`)}</p>
              <p className="ad-kpi-valeur">{k.valeur}</p>
              <p className="ad-kpi-sous">{k.sous}</p>
            </section>
          ))}
        </div>

        <div className="ad-graphiques">
          <section className="ad-carte">
            <h2 className="ad-carte-titre">{t('statistiques.activite')}</h2>
            <p className="ad-carte-sous">{t('statistiques.activiteSous')}</p>
            <svg viewBox={`0 0 ${LARGEUR_GRAPHE} ${HAUTEUR_GRAPHE}`} className="ad-svg-activite" role="img" aria-label={t('statistiques.activite')}>
              <polyline points={pointsActivite} />
            </svg>
            <div className="ad-axe">
              {jours.map((j, i) => (
                <span key={i}>{j.libelle}</span>
              ))}
            </div>
          </section>

          <section className="ad-carte">
            <h2 className="ad-carte-titre">{t('statistiques.repartition')}</h2>
            <p className="ad-carte-sous">{t('statistiques.repartitionSous')}</p>
            <div className="ad-donut-zone">
              <svg viewBox="0 0 160 160" className="ad-donut" aria-hidden="true">
                <circle cx="80" cy="80" r={RAYON_DONUT} className="ad-donut-fond" />
                <circle
                  cx="80"
                  cy="80"
                  r={RAYON_DONUT}
                  className="ad-donut-part"
                  strokeDasharray={`${partClotures} ${CIRCONFERENCE}`}
                />
              </svg>
              <div className="ad-donut-centre">
                <strong>{pourcentageClotures} %</strong>
                <span>{t('statistiques.tauxCloture')}</span>
              </div>
            </div>
            <ul className="ad-legende">
              {legende.map((l) => (
                <li key={l.cle}>
                  <span>
                    <i className="ad-point" style={{ background: l.couleur }} />
                    {t(`statistiques.${l.cle}`)}
                  </span>
                  <strong>{nombre(l.valeur)}</strong>
                </li>
              ))}
            </ul>
            <p className="ad-aide">{t('statistiques.base', { n: nombre(total) })}</p>
          </section>

          <section className="ad-carte">
            <h2 className="ad-carte-titre">{t('statistiques.parDepartement')}</h2>
            <p className="ad-carte-sous">{t('statistiques.parDepartementSous')}</p>
            {PAR_DEPARTEMENT.map((d) => (
              <div key={d.nom} className="ad-barre-dep">
                <div className="ad-barre-dep-ligne">
                  <span>{d.nom}</span>
                  <strong className="ad-or">{nombre(d.volume)}</strong>
                </div>
                <div className="ad-barre-dep-fond">
                  <div className="ad-barre-dep-val" style={{ width: `${(d.volume / maxDepartement) * 100}%` }} />
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="ad-ligne-bas">
          <section className="ad-carte">
            <h2 className="ad-carte-titre">{t('statistiques.recente')}</h2>
            <p className="ad-carte-sous">{t('statistiques.recenteSous')}</p>
            <div className="ad-tableau-conteneur">
              <table className="ad-tableau">
                <thead>
                  <tr>
                    <th scope="col">{t('statistiques.reference')}</th>
                    <th scope="col">{t('statistiques.miseAJour')}</th>
                    <th scope="col">{t('statistiques.auteur')}</th>
                    <th scope="col">{t('statistiques.statut')}</th>
                    <th scope="col">{t('statistiques.heure')}</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVITE_RECENTE.map((r) => (
                    <tr key={r.reference + r.heure}>
                      <td>
                        <span dir="ltr" className="ad-ref">{r.reference}</span>
                      </td>
                      <td>{r.action}</td>
                      <td className="ad-or">{r.auteur}</td>
                      <td>
                        <span className="ad-pastille" data-statut={r.statut}>
                          {t(`statutsDossier.${r.statut}`)}
                        </span>
                      </td>
                      <td>{r.heure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="ad-carte">
            <h2 className="ad-carte-titre">{t('statistiques.vigilance')}</h2>
            <p className="ad-carte-sous">{t('statistiques.vigilanceSous', { n: VIGILANCE.length })}</p>
            {VIGILANCE.map((v) => (
              <div key={v.reference} className="ad-alerte">
                <div>
                  <strong dir="ltr">{v.reference}</strong>
                  <small>{t('statistiques.finGav', { heure: v.heure })}</small>
                </div>
                <span className="ad-alerte-duree">{t('statistiques.reste', { duree: v.reste })}</span>
              </div>
            ))}
            <Bouton variante="secondaire" className="ad-bouton-lien">
              {t('statistiques.consulterGav')}
            </Bouton>
          </section>
        </div>
      </div>
    </div>
  );
}