import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { BarreNavigation, Bouton } from '@/shared/ui';
import { PERSONNES_FICTIVES } from './donneesFictives';
import './fiche.css';

type CodeRole = 'SUSPECT' | 'CRIMINEL' | 'TEMOIN' | 'PLAIGNANT' | 'VICTIME' | 'AVOCAT';
type CodeStatut = 'NOUVELLE' | 'EN_COURS' | 'EN_ATTENTE' | 'CLOTUREE' | 'ARCHIVEE';

interface AffaireLiee {
  reference: string;
  description: string;
  role: CodeRole;
  statut: CodeStatut;
  responsable: string;
}

interface Complement {
  cin: string;
  naissance: string; // AAAA-MM-JJ
  nationalite: 'tunisienne' | 'autre';
  adresse: string;
  observations: string;
  modifieLe: string; // AAAA-MM-JJTHH:MM
  auteur: string;
}

// Données fictives. Les détails viendront de GET /api/personnes/{id}, les affaires du lot 3.
const COMPLEMENTS: Record<number, Complement> = {
  1: {
    cin: '09876543',
    naissance: '1990-03-12',
    nationalite: 'tunisienne',
    adresse: '24, rue de la Liberté, Tunis',
    observations: "Coordonnées recueillies lors de l'audition du 24/11/2026.",
    modifieLe: '2026-11-24T08:57',
    auteur: 'A. Ben Salah · Commissariat de Tunis Centre',
  },
};

const AFFAIRES_LIEES: Record<number, AffaireLiee[]> = {
  1: [
    {
      reference: 'PV-2026-041',
      description: 'Vol à main armée – Rue de Marseille',
      role: 'SUSPECT',
      statut: 'EN_COURS',
      responsable: 'A. Ben Salah',
    },
    {
      reference: 'PV-2026-044',
      description: 'Agression – Avenue Habib Bourguiba',
      role: 'TEMOIN',
      statut: 'NOUVELLE',
      responsable: 'A. Ben Salah',
    },
    {
      reference: 'PV-2026-038',
      description: 'Trafic de stupéfiants',
      role: 'SUSPECT',
      statut: 'EN_COURS',
      responsable: 'S. Trabelsi',
    },
  ],
};

export function PageFichePersonne() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';
  const locale = langue === 'ar' ? 'ar-TN' : 'fr-FR';

  const personne = PERSONNES_FICTIVES.find((p) => String(p.id) === id);
  const complement = personne ? COMPLEMENTS[personne.id] : undefined;
  const affaires = personne ? AFFAIRES_LIEES[personne.id] ?? [] : [];
  const retour = () => navigate('/personnes');

  if (!personne) {
    return (
      <div className="fiche-page" lang={langue} dir={sens}>
        <div className="fiche-barre-decor" aria-hidden="true" />
        <div className="fiche-shell">
          {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
          <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />
          <div className="fiche-vide">
            <p>{t('fiche.introuvable')}</p>
            <Bouton variante="secondaire" className="fiche-btn" onClick={retour}>
              {t('fiche.retour')}
            </Bouton>
          </div>
        </div>
      </div>
    );
  }

  const naissance = complement
    ? new Date(`${complement.naissance}T00:00:00`).toLocaleDateString(locale)
    : '—';
  const modifie = complement ? new Date(complement.modifieLe) : null;

  return (
    <div className="fiche-page" lang={langue} dir={sens}>
      <div className="fiche-barre-decor" aria-hidden="true" />

      <div className="fiche-shell">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />

        <p className="fiche-fil">{t('fiche.fil', { nom: personne.nom })}</p>

        <div className="fiche-entete">
          <div>
            <h1 className="fiche-titre">{t('fiche.titre')}</h1>
            <p className="fiche-resume">
              {t('fiche.resume', { nom: personne.nom, cin: complement?.cin ?? '—', n: affaires.length })}
            </p>
          </div>
          <div className="fiche-actions">
            <Bouton variante="secondaire" className="fiche-btn" onClick={retour}>
              <span aria-hidden="true">{langue === 'ar' ? '→' : '←'}</span> {t('fiche.retour')}
            </Bouton>
            {/* L'action arrivera avec F4.3 (modification) */}
            <Bouton className="fiche-btn fiche-btn-or">{t('fiche.modifier')}</Bouton>
          </div>
        </div>

        <div className="fiche-colonnes">
          <section className="fiche-panneau" aria-labelledby="fiche-identite">
            <h2 id="fiche-identite" className="fiche-section-titre">
              {t('fiche.identite')}
            </h2>

            <div className="fiche-personne-ligne">
              <h3 className="fiche-nom">{personne.nom}</h3>
              <div className="fiche-etiquettes">
                <span className="fiche-tag">
                  {personne.type === 'morale' ? t('fiche.morale') : t('fiche.physique')}
                </span>
                <span className={personne.actif ? 'fiche-tag' : 'fiche-tag fiche-tag--inactif'}>
                  {personne.actif ? t('fiche.actif') : t('fiche.inactif')}
                </span>
              </div>
            </div>

            <dl className="fiche-details">
              <div>
                <dt>{t('fiche.nom')}</dt>
                <dd>{personne.nom}</dd>
              </div>
              <div>
                <dt>{t('fiche.cin')}</dt>
                <dd dir="ltr">{complement?.cin ?? '—'}</dd>
              </div>
              <div>
                <dt>{t('fiche.naissance')}</dt>
                <dd>{naissance}</dd>
              </div>
              <div>
                <dt>{t('fiche.nationalite')}</dt>
                <dd>{complement ? t(`fiche.${complement.nationalite}`) : '—'}</dd>
              </div>
              <div>
                <dt>{t('fiche.telephone')}</dt>
                <dd dir="ltr">{personne.telephone}</dd>
              </div>
              <div>
                <dt>{t('fiche.email')}</dt>
                <dd dir="ltr">{personne.email}</dd>
              </div>
              <div className="fiche-plein">
                <dt>{t('fiche.adresse')}</dt>
                <dd>{complement?.adresse ?? '—'}</dd>
              </div>
              <div className="fiche-plein">
                <dt>{t('fiche.observations')}</dt>
                <dd className="fiche-muted">{complement?.observations ?? '—'}</dd>
              </div>
            </dl>

            {complement && modifie && (
              <footer className="fiche-pied">
                <p>
                  {t('fiche.derniereModif', {
                    date: modifie.toLocaleDateString(locale),
                    heure: modifie.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
                  })}
                </p>
                <p>{t('fiche.enregistreePar', { auteur: complement.auteur })}</p>
              </footer>
            )}
          </section>

          <section className="fiche-panneau" aria-labelledby="fiche-affaires">
            <h2 id="fiche-affaires" className="fiche-section-titre">
              {t('fiche.affaires', { n: affaires.length })}
            </h2>
            <p className="fiche-intro">{t('fiche.affairesAide')}</p>

            {affaires.length === 0 ? (
              <p className="fiche-muted">{t('fiche.aucuneAffaire')}</p>
            ) : (
              <div className="fiche-cas">
                {affaires.map((a) => (
                  <article key={a.reference} className="fiche-cas-item">
                    <div className="fiche-cas-entete">
                      <span dir="ltr" className="fiche-or">{a.reference}</span>
                      <span className={a.role === 'SUSPECT' ? 'fiche-tag fiche-tag--suspect' : 'fiche-tag'}>
                        {t(`fiche.roles.${a.role}`)}
                      </span>
                    </div>
                    <p className="fiche-muted">{a.description}</p>
                    <p>
                      {t(`statutsDossier.${a.statut}`)} · {a.responsable}
                    </p>
                  </article>
                ))}
              </div>
            )}

            <section className="fiche-suivi" aria-labelledby="fiche-suivi-titre">
              <h3 id="fiche-suivi-titre" className="fiche-section-titre">
                {t('fiche.suiviTitre')}
              </h3>
              <p className="fiche-muted">{t('fiche.suiviTexte')}</p>
              <p className="fiche-acces">{t('fiche.acces')}</p>
            </section>
          </section>
        </div>
      </div>
    </div>
  );
}