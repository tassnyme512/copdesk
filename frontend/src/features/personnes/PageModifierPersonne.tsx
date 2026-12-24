import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { BarreNavigation, Bouton } from '@/shared/ui';
import { PERSONNES_FICTIVES } from './donneesFictives';
import { AFFAIRES_LIEES, COMPLEMENTS } from './PageFichePersonne';
import './fiche.css';
import './modifier.css';

type Erreurs = { nom?: boolean; prenom?: boolean; cin?: boolean };

interface SaisieProps {
  id: string;
  label: string;
  valeur: string;
  onChange: (valeur: string) => void;
  type?: string;
  ltr?: boolean;
  pleine?: boolean;
  erreur?: boolean;
  messageErreur?: string;
}

function Saisie({
  id,
  label,
  valeur,
  onChange,
  type = 'text',
  ltr = false,
  pleine = false,
  erreur = false,
  messageErreur,
}: SaisieProps) {
  return (
    <div className={pleine ? 'm-champ m-pleine' : 'm-champ'}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        dir={ltr ? 'ltr' : undefined}
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={erreur || undefined}
        aria-describedby={erreur ? `${id}-erreur` : undefined}
      />
      {erreur && messageErreur && (
        <span id={`${id}-erreur`} role="alert" className="m-erreur">
          {messageErreur}
        </span>
      )}
    </div>
  );
}

export function PageModifierPersonne() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';
  const fleche = langue === 'ar' ? '→' : '←';

  const personne = PERSONNES_FICTIVES.find((p) => String(p.id) === id);
  const complement = personne ? COMPLEMENTS[personne.id] : undefined;
  const affaires = personne ? AFFAIRES_LIEES[personne.id] ?? [] : [];

  // Valeurs de départ : celles de la fiche
  const [physique, setPhysique] = useState(personne?.type !== 'morale');
  const [nom, setNom] = useState(complement?.nomFamille ?? personne?.nom ?? '');
  const [prenom, setPrenom] = useState(complement?.prenom ?? '');
  const [cin, setCin] = useState(complement?.cin ?? '');
  const [naissance, setNaissance] = useState(complement?.naissance ?? '');
  const [nationalite, setNationalite] = useState<'tunisienne' | 'autre'>(
    complement?.nationalite ?? 'tunisienne',
  );
  const [telephone, setTelephone] = useState(personne?.telephone ?? '');
  const [email, setEmail] = useState(personne?.email ?? '');
  const [adresse, setAdresse] = useState(complement?.adresse ?? '');
  const [observations, setObservations] = useState(complement?.observations ?? '');
  const [actif, setActif] = useState(personne?.actif ?? true);
  const [erreurs, setErreurs] = useState<Erreurs>({});

  const retour = () => navigate(`/personnes/${id}`);

  function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nouvelles: Erreurs = { nom: !nom.trim(), cin: !cin.trim() };
    if (physique) nouvelles.prenom = !prenom.trim();
    setErreurs(nouvelles);
    if (Object.values(nouvelles).some(Boolean)) return;

    // TODO : PUT /api/personnes/{id} quand la connexion (lot 1) sera fusionnée.
    navigate(`/personnes/${id}`);
  }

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

  const nomAffiche = `${prenom} ${nom}`.trim();

  return (
    <div className="fiche-page" lang={langue} dir={sens}>
      <div className="shell">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />

        <nav className="breadcrumb">{t('fiche.fil', { nom: nomAffiche })}</nav>

        <div className="heading">
          <div>
            <h1>{t('fiche.modifierTitre')}</h1>
            <p>{t('fiche.resume', { nom: nomAffiche, cin, n: affaires.length })}</p>
          </div>
          <div className="actions">
            <Bouton variante="secondaire" className="button" onClick={retour}>
              <span aria-hidden="true">{fleche}</span> {t('fiche.retour')}
            </Bouton>
          </div>
        </div>

        <form onSubmit={enregistrer} noValidate>
          <div className="columns">
            <section className="panel" aria-labelledby="modif-identite">
              <h2 id="modif-identite">{t('fiche.identite')}</h2>

              <div className="m-ligne-type">
                <div className="m-groupe">
                  <span className="m-label">{t('personnesImpliquees.typeIdentite')}</span>
                  <div className="m-segment" role="group" aria-label={t('personnesImpliquees.typeIdentite')}>
                    <button type="button" aria-pressed={physique} onClick={() => setPhysique(true)}>
                      {t('fiche.physique')}
                    </button>
                    <button type="button" aria-pressed={!physique} onClick={() => setPhysique(false)}>
                      {t('fiche.morale')}
                    </button>
                  </div>
                </div>
              </div>

              <div className="m-grille">
                <Saisie
                  id="nom"
                  label={`${t('fiche.nom')} *`}
                  valeur={nom}
                  onChange={setNom}
                  erreur={erreurs.nom}
                  messageErreur={t('fiche.obligatoire')}
                />
                {physique && (
                  <Saisie
                    id="prenom"
                    label={`${t('fiche.prenom')} *`}
                    valeur={prenom}
                    onChange={setPrenom}
                    erreur={erreurs.prenom}
                    messageErreur={t('fiche.obligatoire')}
                  />
                )}
                <Saisie
                  id="cin"
                  label={`${t('fiche.cin')} *`}
                  valeur={cin}
                  onChange={setCin}
                  ltr
                  erreur={erreurs.cin}
                  messageErreur={t('fiche.obligatoire')}
                />
                <Saisie
                  id="naissance"
                  type="date"
                  label={t('fiche.naissance')}
                  valeur={naissance}
                  onChange={setNaissance}
                />
                <div className="m-champ">
                  <label htmlFor="nationalite">{t('fiche.nationalite')}</label>
                  <select
                    id="nationalite"
                    value={nationalite}
                    onChange={(e) => setNationalite(e.target.value as 'tunisienne' | 'autre')}
                  >
                    <option value="tunisienne">{t('fiche.tunisienne')}</option>
                    <option value="autre">{t('fiche.autre')}</option>
                  </select>
                </div>
                <Saisie
                  id="telephone"
                  label={t('fiche.telephone')}
                  valeur={telephone}
                  onChange={setTelephone}
                  ltr
                />
                <Saisie
                  id="email"
                  type="email"
                  label={t('fiche.email')}
                  valeur={email}
                  onChange={setEmail}
                  ltr
                />
                <Saisie
                  id="adresse"
                  label={t('fiche.adresse')}
                  valeur={adresse}
                  onChange={setAdresse}
                  pleine
                />
                <div className="m-champ m-pleine">
                  <label htmlFor="observations">{t('fiche.observations')}</label>
                  <textarea
                    id="observations"
                    rows={3}
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                  />
                </div>
              </div>
            </section>

            <section className="panel" aria-labelledby="modif-affaires">
              <h2 id="modif-affaires">{t('fiche.affaires', { n: affaires.length })}</h2>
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
                        {t(`statutsDossier.${a.statut}`)} · {a.responsable}
                      </p>
                    </article>
                  ))
                )}
              </div>
              <p className="m-note">{t('fiche.roleModifiable')}</p>

              <div className="m-statut">
                <span className="m-label">{t('fiche.statutPersonne')}</span>
                <div className="m-segment" role="group" aria-label={t('fiche.statutPersonne')}>
                  <button type="button" aria-pressed={actif} onClick={() => setActif(true)}>
                    {t('fiche.actif')}
                  </button>
                  <button type="button" aria-pressed={!actif} onClick={() => setActif(false)}>
                    {t('fiche.inactif')}
                  </button>
                </div>
              </div>
            </section>
          </div>

          <div className="m-actions-bas">
            <Bouton variante="secondaire" className="button" onClick={retour}>
              {t('commun.annuler')}
            </Bouton>
            <Bouton type="submit" className="button button--gold">
              {t('fiche.enregistrer')}
            </Bouton>
          </div>
        </form>
      </div>
    </div>
  );
}