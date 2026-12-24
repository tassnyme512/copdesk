import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BarreNavigation, Bouton, Champ } from '@/shared/ui';
import { TYPES_PERSONNE } from '@/shared/constants/enums';
import { creerPersonne } from '@/services/personnesService';
import { AFFAIRES_FICTIVES } from './donneesFictives';
import './personnes.css';

type Identite = 'physique' | 'morale';
type Erreurs = Partial<Record<'nom' | 'prenom' | 'cin' | 'affaire' | 'role', string>>;

interface PropsFormulairePersonne {
  onRetour: () => void;
  onEnregistree: () => void;
}

interface ListeProps {
  id: string;
  titre: string;
  valeur: string;
  onChange: (valeur: string) => void;
  erreur?: string;
  children: ReactNode;
}

function Liste({ id, titre, valeur, onChange, erreur, children }: ListeProps) {
  const idErreur = `${id}-erreur`;
  return (
    <div className="pi-groupe">
      <label htmlFor={id} className="pi-label">{titre}</label>
      <select
        id={id}
        className="pi-champ pi-liste"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : undefined}
      >
        {children}
      </select>
      {erreur && (
        <span id={idErreur} className="pi-erreur" role="alert">
          {erreur}
        </span>
      )}
    </div>
  );
}

export function FormulairePersonne({ onRetour, onEnregistree }: PropsFormulairePersonne) {
  const { t, i18n } = useTranslation();
  const langue = i18n.resolvedLanguage === 'fr' ? 'fr' : 'ar';
  const sens = langue === 'ar' ? 'rtl' : 'ltr';

  const [identite, setIdentite] = useState<Identite>('physique');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [cin, setCin] = useState('');
  const [naissance, setNaissance] = useState('');
  const [nationalite, setNationalite] = useState('tunisienne');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [adresse, setAdresse] = useState('');
  const [notes, setNotes] = useState('');
  const [affaire, setAffaire] = useState('');
  const [role, setRole] = useState('');
  const [actif, setActif] = useState(true);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);
  const [echecServeur, setEchecServeur] = useState(false);

  const obligatoire = t('personnesImpliquees.champObligatoire');

  async function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    const nouvellesErreurs: Erreurs = {};
    if (!nom.trim()) nouvellesErreurs.nom = obligatoire;
    if (identite === 'physique' && !prenom.trim()) nouvellesErreurs.prenom = obligatoire;
    if (!cin.trim()) nouvellesErreurs.cin = obligatoire;
    if (!affaire) nouvellesErreurs.affaire = obligatoire;
    if (!role) nouvellesErreurs.role = obligatoire;
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;

    setEnvoi(true);
    setEchecServeur(false);
    try {
      // Affaire, rôle, date, nationalité, e-mail, notes et statut ne sont pas envoyés :
      // la table personne ne les contient pas encore (voir l'équipe).
      await creerPersonne({
        nom: nom.trim(),
        // Une personne morale n'a pas de prénom dans le formulaire : la table l'exige, on reprend le nom.
        prenom: prenom.trim() || nom.trim(),
        cin: cin.trim(),
        telephone: telephone.trim(),
        adresse: adresse.trim(),
      });
      onEnregistree();
    } catch {
      setEchecServeur(true);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="pi-page" lang={langue} dir={sens}>
      <div className="pi-barre-decor" aria-hidden="true" />

      <div className="pi-conteneur">
        {/* TEMPORAIRE : le rôle viendra de la connexion (lot 1) */}
        <BarreNavigation role="OFFICIER" onDeconnexion={() => undefined} />

        <div className="pi-entete">
          <div>
            <p className="pi-fil">{t('personnesImpliquees.filAjout')}</p>
            <h1 className="pi-titre">{t('personnesImpliquees.ajoutTitre')}</h1>
          </div>
          <Bouton variante="secondaire" className="pi-retour" onClick={onRetour}>
            {t('personnesImpliquees.retour')}
          </Bouton>
        </div>

        <form className="pi-form" onSubmit={enregistrer} noValidate>
          <div className="pi-form-colonnes">
            <section className="pi-carte" aria-labelledby="pi-identite">
              <h2 id="pi-identite" className="pi-carte-titre">
                {t('personnesImpliquees.identite')}
              </h2>

              <div className="pi-groupe">
                <span className="pi-label">{t('personnesImpliquees.typeIdentite')} *</span>
                <div className="pi-segment" role="group" aria-label={t('personnesImpliquees.typeIdentite')}>
                  <button
                    type="button"
                    aria-pressed={identite === 'physique'}
                    className="pi-segment-bouton"
                    onClick={() => setIdentite('physique')}
                  >
                    {t('personnesImpliquees.typePhysique')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={identite === 'morale'}
                    className="pi-segment-bouton"
                    onClick={() => setIdentite('morale')}
                  >
                    {t('personnesImpliquees.typeMorale')}
                  </button>
                </div>
              </div>

              <div className="pi-grille">
                <Champ
                  titre={`${t('personnesImpliquees.champNom')} *`}
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  erreur={erreurs.nom}
                />
                {identite === 'physique' && (
                  <Champ
                    titre={`${t('personnesImpliquees.champPrenom')} *`}
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                    erreur={erreurs.prenom}
                  />
                )}
                <Champ
                  titre={`${t('personnesImpliquees.champCin')} *`}
                  value={cin}
                  onChange={(e) => setCin(e.target.value)}
                  erreur={erreurs.cin}
                />
                <Champ
                  titre={t('personnesImpliquees.naissance')}
                  type="date"
                  value={naissance}
                  onChange={(e) => setNaissance(e.target.value)}
                />
                <Liste
                  id="nationalite"
                  titre={t('personnesImpliquees.nationalite')}
                  valeur={nationalite}
                  onChange={setNationalite}
                >
                  <option value="tunisienne">{t('personnesImpliquees.nationalites.tunisienne')}</option>
                  <option value="autre">{t('personnesImpliquees.nationalites.autre')}</option>
                </Liste>
                <Champ
                  titre={t('personnesImpliquees.telephone')}
                  type="tel"
                  dir="ltr"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                />
                <Champ
                  titre={t('personnesImpliquees.email')}
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Champ
                  className="pi-pleine"
                  titre={t('personnesImpliquees.adresse')}
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                />
              </div>

              <div className="pi-groupe">
                <label htmlFor="notes" className="pi-label">{t('personnesImpliquees.notes')}</label>
                <textarea
                  id="notes"
                  className="pi-champ pi-zone"
                  rows={3}
                  placeholder={t('personnesImpliquees.notesAide')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </section>

            <section className="pi-carte" aria-labelledby="pi-liaison">
              <h2 id="pi-liaison" className="pi-carte-titre">
                {t('personnesImpliquees.liaison')}
              </h2>
              <p className="pi-aide">{t('personnesImpliquees.liaisonAide')}</p>

              <Liste
                id="affaire"
                titre={`${t('personnesImpliquees.affaire')} *`}
                valeur={affaire}
                onChange={setAffaire}
                erreur={erreurs.affaire}
              >
                <option value="">{t('personnesImpliquees.selectionner')}</option>
                {AFFAIRES_FICTIVES.map((a) => (
                  <option key={a.id} value={a.reference}>
                    {a.reference}
                  </option>
                ))}
              </Liste>

              <Liste
                id="role"
                titre={`${t('personnesImpliquees.roleLabel')} *`}
                valeur={role}
                onChange={setRole}
                erreur={erreurs.role}
              >
                <option value="">{t('personnesImpliquees.selectionner')}</option>
                {TYPES_PERSONNE.map((r) => (
                  <option key={r} value={r}>
                    {t(`personnesImpliquees.roles.${r}`)}
                  </option>
                ))}
              </Liste>

              <div className="pi-groupe">
                <span className="pi-label">{t('personnesImpliquees.statutPersonne')}</span>
                <div className="pi-segment" role="group" aria-label={t('personnesImpliquees.statutPersonne')}>
                  <button
                    type="button"
                    aria-pressed={actif}
                    className="pi-segment-bouton"
                    onClick={() => setActif(true)}
                  >
                    {t('personnesImpliquees.actif')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={!actif}
                    className="pi-segment-bouton"
                    onClick={() => setActif(false)}
                  >
                    {t('personnesImpliquees.inactif')}
                  </button>
                </div>
              </div>

              <div className="pi-carte-info">
                <strong>{t('personnesImpliquees.carteUniqueTitre')}</strong>
                <p>{t('personnesImpliquees.carteUniqueTexte')}</p>
              </div>
            </section>
          </div>

          {echecServeur && (
            <p role="alert" className="pi-erreur-globale">
              {t('personnesImpliquees.erreurCreation')}
            </p>
          )}

          <div className="pi-form-actions">
            <Bouton variante="secondaire" className="pi-annuler" onClick={onRetour}>
              {t('commun.annuler')}
            </Bouton>
            <Bouton type="submit" className="pi-submit" disabled={envoi}>
              {t('personnesImpliquees.ajouterPersonne')}
            </Bouton>
          </div>
        </form>
      </div>
    </div>
  );
}