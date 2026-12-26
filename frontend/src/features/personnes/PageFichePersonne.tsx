import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { BarreNavigation, Bouton } from '@/shared/ui';
import { useAuth } from '@/shared/auth';
import type { StatutAffaire } from '@/shared/constants/enums';
import {
  affairesDePersonne,
  trouverPersonne,
  type AffaireLieeApi,
  type Personne,
} from '@/services/personnesService';
import { CLE_STATUT_DOSSIER } from './libellesStatut';
import './fiche.css';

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

const cleStatut = (statut: string) => CLE_STATUT_DOSSIER[statut as StatutAffaire] ?? 'EN_COURS';

export function PageFichePersonne() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { utilisateur } = useAuth();

  const [personne, setPersonne] = useState<Personne | null>(null);
  const [affaires, setAffaires] = useState<AffaireLieeApi[]>([]);
  const [chargement, setChargement] = useState(true);
  const [introuvable, setIntrouvable] = useState(false);

  useEffect(() => {
    const numero = Number(id);
    setChargement(true);
    setIntrouvable(false);
    if (!id || Number.isNaN(numero)) {
      setIntrouvable(true);
      setChargement(false);
      return;
    }
    trouverPersonne(numero)
      .then(setPersonne)
      .catch(() => setIntrouvable(true))
      .finally(() => setChargement(false));
    affairesDePersonne(numero)
      .then(setAffaires)
      .catch(() => setAffaires([]));
  }, [id]);

  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';
  const locale = langue === 'ar' ? 'ar-TN' : 'fr-FR';
  const retour = () => navigate('/personnes');

  const formaterDate = (iso?: string | null) =>
    iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(locale) : '—';

  if (chargement) {
    return <p role="status">{t('connexion.verification')}</p>;
  }

  if (introuvable || !personne) {
    return (
      <div className="fiche-page" lang={langue} dir={sens}>
        <div className="shell">
          {utilisateur && (
            <BarreNavigation role={utilisateur.role} nom={utilisateur.nom} onDeconnexion={() => undefined} />
          )}
          <p>{t('fiche.introuvable')}</p>
          <Bouton variante="secondaire" className="button" onClick={retour}>
            {t('fiche.retour')}
          </Bouton>
        </div>
      </div>
    );
  }

  const nomAffiche = `${personne.prenom} ${personne.nom}`;
  const nationalite =
    personne.nationalite === 'tunisienne' || personne.nationalite === 'autre'
      ? t(`fiche.${personne.nationalite}`)
      : personne.nationalite ?? '—';

  return (
    <div className="fiche-page" lang={langue} dir={sens}>
      <div className="shell">
        {utilisateur && (
          <BarreNavigation role={utilisateur.role} nom={utilisateur.nom} onDeconnexion={() => undefined} />
        )}

        <nav className="breadcrumb">{t('fiche.fil', { nom: nomAffiche })}</nav>

        <div className="heading">
          <div>
            <h1>{t('fiche.titre')}</h1>
            <p>
              {t('fiche.resume', {
                nom: nomAffiche,
                cin: personne.cin ?? '—',
                n: affaires.length,
              })}
            </p>
          </div>
          <div className="actions">
            <Bouton variante="secondaire" className="button" onClick={retour}>
              <span aria-hidden="true">{langue === 'ar' ? '→' : '←'}</span> {t('fiche.retour')}
            </Bouton>
            <Bouton className="button button--gold" onClick={() => navigate(`/personnes/${personne.id}/modifier`)}>
              {t('fiche.modifier')}
            </Bouton>
          </div>
        </div>

        <div className="columns">
          <section className="panel" aria-labelledby="fiche-identite">
            <h2 id="fiche-identite">{t('fiche.identite')}</h2>

            <div className="person-line">
              <h3>{nomAffiche}</h3>
              <div className="person-tags">
                <span className="tag">{t('fiche.physique')}</span>
                <span className="tag">{personne.actif === false ? t('fiche.inactif') : t('fiche.actif')}</span>
              </div>
            </div>

            <dl className="details">
              <Donnee label={t('fiche.nom')} valeur={personne.nom} />
              <Donnee label={t('fiche.prenom')} valeur={personne.prenom} />
              <div aria-hidden="true" />
              <Donnee label={t('fiche.cin')} valeur={personne.cin ?? '—'} ltr />
              <Donnee label={t('fiche.naissance')} valeur={formaterDate(personne.dateNaissance)} />
              <Donnee label={t('fiche.nationalite')} valeur={nationalite} />
              <Donnee label={t('fiche.telephone')} valeur={personne.telephone ?? '—'} ltr />
              <Donnee label={t('fiche.email')} valeur={personne.email ?? '—'} ltr />
              <Donnee label={t('fiche.adresse')} valeur={personne.adresse ?? '—'} pleine />
              <Donnee label={t('fiche.observations')} valeur={personne.observations ?? '—'} pleine discret />
            </dl>
          </section>

          <section className="panel" aria-labelledby="fiche-affaires">
            <h2 id="fiche-affaires">{t('fiche.affaires', { n: affaires.length })}</h2>
            <p className="intro">{t('fiche.affairesAide')}</p>

            <div className="cases">
              {affaires.length === 0 ? (
                <p className="muted">{t('fiche.aucuneAffaire')}</p>
              ) : (
                affaires.map((a) => (
                  <article key={a.reference} className="case">
                    <div className="case-head">
                      <span dir="ltr" className="case-ref">{a.reference}</span>
                      <span className={a.role === 'SUSPECT' ? 'tag tag--suspect' : 'tag'}>
                        {t(`fiche.roles.${a.role}`)}
                      </span>
                    </div>
                    <p className="muted">{a.description}</p>
                    <p>
                      {t(`statutsDossier.${cleStatut(a.statut)}`)}
                    </p>
                  </article>
                ))
              )}
            </div>

            <section className="tracking" aria-labelledby="fiche-suivi">
              <h3 id="fiche-suivi">{t('fiche.suiviTitre')}</h3>
              <p className="muted">{t('fiche.suiviTexte')}</p>
              <p className="notice">{t('fiche.acces')}</p>
            </section>
          </section>
        </div>
      </div>
    </div>
  );
}