import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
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
  prenom: string;
  nomFamille: string;
  cin: string;
  naissance: string; // AAAA-MM-JJ
  nationalite: 'tunisienne' | 'autre';
  adresse: string;
  observations: string;
  modifieLe: string; // AAAA-MM-JJTHH:MM
  auteur: string;
}

// Données fictives. Les détails viendront de GET /api/personnes/{id}, les affaires du lot 3.
export const COMPLEMENTS: Record<number, Complement> = {
  1: {
    prenom: 'Karim',
    nomFamille: 'Jlassi',
    cin: '09876543',
    naissance: '1990-03-12',
    nationalite: 'tunisienne',
    adresse: '24, rue de la Liberté, Tunis',
    observations: "Coordonnées recueillies lors de l'audition du 24/11/2026.",
    modifieLe: '2026-11-24T08:57',
    auteur: 'A. Ben Salah · Commissariat de Tunis Centre',
  },
};

export const AFFAIRES_LIEES: Record<number, AffaireLiee[]> = {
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

function Donnee({
  label,
  valeur,
  ltr = false,
  pleine = false,
  discret = false,
}: {
  label: string;
  valeur: string;
  ltr?: boolean;
  pleine?: boolean;
  discret?: boolean;
}) {
  return (
    <div className={pleine ? 'full' : undefined}>
      <dt>{label}</dt>
      <dd dir={ltr ? 'ltr' : undefined} className={discret ? 'muted' : undefined}>
        {valeur}
      </dd>
    </div>
  );
}

export function PageFichePersonne() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';
  const locale = langue === 'ar' ? 'ar-TN' : 'fr-FR';
  const retour = () => navigate('/personnes');

  const personne = PERSONNES_FICTIVES.find((p) => String(p.id) === id);

  if (!personne) {
    return (
      <div className="fiche-page" lang={langue} dir={sens}>
        <div className="shell">
          {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
          <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />
          <p>{t('fiche.introuvable')}</p>
          <Bouton variante="secondaire" className="button" onClick={retour}>
            {t('fiche.retour')}
          </Bouton>
        </div>
      </div>
    );
  }

  const complement = COMPLEMENTS[personne.id];
  const affaires = AFFAIRES_LIEES[personne.id] ?? [];
  const nomAffiche = complement ? `${complement.prenom} ${complement.nomFamille}` : personne.nom;
  const fleche = langue === 'ar' ? '→' : '←';
  const naissance = complement
    ? new Date(`${complement.naissance}T00:00:00`).toLocaleDateString(locale)
    : '—';
  const modifie = complement ? new Date(complement.modifieLe) : null;

  return (
    <div className="fiche-page" lang={langue} dir={sens}>
      <div className="shell">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />

        <nav className="breadcrumb">{t('fiche.fil', { nom: nomAffiche })}</nav>

        <div className="heading">
          <div>
            <h1>{t('fiche.titre')}</h1>
            <p>
              {t('fiche.resume', {
                nom: nomAffiche,
                cin: complement?.cin ?? '—',
                n: affaires.length,
              })}
            </p>
          </div>
          <div className="actions">
            <Bouton variante="secondaire" className="button" onClick={retour}>
              <span aria-hidden="true">{fleche}</span> {t('fiche.retour')}
            </Bouton>
            {/* L'action arrivera avec F4.3 (modification) */}
            <Bouton className="fiche-btn fiche-btn-or" onClick={() => navigate(`/personnes/${personne.id}/modifier`)}>
            {t('fiche.modifier')}
</Bouton>
          </div>
        </div>

        <div className="columns">
          <section className="panel" aria-labelledby="identite">
            <h2 id="identite">{t('fiche.identite')}</h2>

            <div className="person-line">
              <h3>{nomAffiche}</h3>
              <div className="person-tags">
                <span className="tag">
                  {personne.type === 'morale' ? t('fiche.morale') : t('fiche.physique')}
                </span>
                <span className="tag">{personne.actif ? t('fiche.actif') : t('fiche.inactif')}</span>
              </div>
            </div>

            <dl className="details">
              <Donnee label={t('fiche.nom')} valeur={complement?.nomFamille ?? personne.nom} />
              <Donnee label={t('fiche.prenom')} valeur={complement?.prenom ?? '—'} />
              <div aria-hidden="true" />
              <Donnee label={t('fiche.cin')} valeur={complement?.cin ?? '—'} ltr />
              <Donnee label={t('fiche.naissance')} valeur={naissance} />
              <Donnee
                label={t('fiche.nationalite')}
                valeur={complement ? t(`fiche.${complement.nationalite}`) : '—'}
              />
              <Donnee label={t('fiche.telephone')} valeur={personne.telephone} ltr />
              <Donnee label={t('fiche.email')} valeur={personne.email} ltr />
              <Donnee label={t('fiche.adresse')} valeur={complement?.adresse ?? '—'} pleine />
              <Donnee
                label={t('fiche.observations')}
                valeur={complement?.observations ?? '—'}
                pleine
                discret
              />
            </dl>

            {complement && modifie && (
              <footer className="record">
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

          <section className="panel" aria-labelledby="affaires">
            <h2 id="affaires">{t('fiche.affaires', { n: affaires.length })}</h2>
            <p className="intro">{t('fiche.affairesAide')}</p>

            <div className="cases">
              {affaires.length === 0 ? (
                <p className="muted">{t('fiche.aucuneAffaire')}</p>
              ) : (
                affaires.map((a) => (
                  <article key={a.reference} className="case">
                    <div className="case-head">
                      <Link to={`/affaires/${encodeURIComponent(a.reference)}`} dir="ltr" className="case-ref">
                      {a.reference}
                      </Link>
                      <span className={a.role === 'SUSPECT' ? 'tag tag--suspect' : 'tag'}>
                        {t(`fiche.roles.${a.role}`)}
                      </span>
                    </div>
                    <p className="muted">{a.description}</p>
                    <p>
                      {t(`statutsDossier.${a.statut}`)} · {a.responsable}
                    </p>
                  </article>
                ))
              )}
            </div>

            <section className="tracking" aria-labelledby="suivi">
              <h3 id="suivi">{t('fiche.suiviTitre')}</h3>
              <p className="muted">{t('fiche.suiviTexte')}</p>
              <p className="notice">{t('fiche.acces')}</p>
            </section>
          </section>
        </div>
      </div>
    </div>
  );
}