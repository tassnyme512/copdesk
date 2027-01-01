import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { getDepartements } from '@/services/departementService';
import type { Departement } from '@/services/departementService';
import {
  creerEmploye,
  getEmploye,
  getEmployes,
  modifierEmploye,
  supprimerEmploye,
  versEmployeInput,
} from '@/services/employeService';
import type { Employe, EmployeInput } from '@/services/employeService';
import { useAuth } from '@/shared/auth';
import { ROLES } from '@/shared/constants/enums';
import { choixDeGrades } from '@/shared/constants/grades';
import { ChampRecherche, Bouton, Ecran, FenetreConfirmation } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';
import { Onglets } from './Onglets';

export function PersonnelFr() {
  const { t } = useTranslation();
  const admin = useAuth().utilisateur?.role === 'ADMINISTRATEUR';
  const { donnees, erreur } = useChargement(getEmployes);
  const [recherche, setRecherche] = useState('');
  const texte = recherche.trim().toLowerCase();
  const visibles = (donnees ?? []).filter((e) => `${e.matricule} ${e.prenom} ${e.nom}`.toLowerCase().includes(texte));

  return (
    <Ecran titre={t('menu.personnel')} erreur={erreur}>
      <Onglets />
      <div className="rangee">
        <ChampRecherche texte={t('app.indiceEmploye')} valeur={recherche} onChange={setRecherche} />
        {admin && <Link className="bouton bouton--principal" to="/employes/nouveau">{t('staff.nouvelEmploye')}</Link>}
      </div>
      <section className="carte">
        <table className="liste">
          <thead>
            <tr>
              <th>{t('app.matricule')}</th><th>{t('app.nom')}</th><th>{t('app.grade')}</th>
              <th>{t('staff.departement')}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((e) => (
              <tr key={e.id}>
                <td>{e.matricule}</td>
                <td><Link to={`/employes/${e.id}`}>{e.prenom} {e.nom}</Link></td>
                <td>{e.grade}</td>
                <td>{e.departement?.nom ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {donnees && visibles.length === 0 && <p>{t('app.aucun')}</p>}
      </section>
    </Ecran>
  );
}

export function EmployeDetail() {
  const id = Number(useParams().id);
  const { t } = useTranslation();
  const admin = useAuth().utilisateur?.role === 'ADMINISTRATEUR';
  const { donnees: e, erreur, agir } = useChargement(() => getEmploye(id), id);
  const navigate = useNavigate();
  const [confirmer, setConfirmer] = useState(false);
  const champs: [string, string | null | undefined][] = e
    ? [
        [t('app.matricule'), e.matricule],
        [t('app.type'), e.type && t(`roles.${e.type}`)],
        [t('app.grade'), e.grade],
        [t('staff.departement'), e.departement?.nom],
        [t('app.email'), e.email],
        [t('app.telephone'), e.telephone],
        [t('staff.dateEmbauche'), e.dateEmbauche],
        ...(e.type === 'CHEF_DEPARTEMENT' ? [[t('plus.fonction'), e.fonction] as [string, string | null | undefined]] : []),
        ...(e.type === 'CHEF_DEPARTEMENT' || e.type === 'CHEF_COMMISSARIAT'
          ? [[t('plus.dateNomination'), e.dateNomination] as [string, string | null | undefined]]
          : []),
        ...(e.type === 'OFFICIER' ? [[t('staff.specialite'), e.specialite] as [string, string | null | undefined]] : []),
      ]
    : [];

  return (
    <Ecran titre={e ? `${e.prenom} ${e.nom}` : t('menu.personnel')} erreur={erreur}>
      <Onglets />
      {e && (
        <section className="carte">
          <dl className="grille">
            {champs.map(([titre, valeur]) => (
              <div key={titre}><dt>{titre}</dt><dd>{valeur || '—'}</dd></div>
            ))}
          </dl>
          {admin && (
            <div className="rangee">
              <Link className="bouton bouton--principal" to={`/employes/${id}/modifier`}>{t('app.modifier')}</Link>
              <Bouton variante="danger" onClick={() => setConfirmer(true)}>{t('staff.supprimer')}</Bouton>
            </div>
          )}
          <FenetreConfirmation
            danger
            ouverte={confirmer}
            texte={t('staff.confirmerSuppression', { nom: `${e.prenom} ${e.nom}` })}
            onAnnuler={() => setConfirmer(false)}
            onConfirmer={() => {
              setConfirmer(false);
              void agir(() => supprimerEmploye(id)).then((ok) => ok && navigate('/employes'));
            }}
          />
        </section>
      )}
    </Ecran>
  );
}

const VIDE: EmployeInput = {
  matricule: '', nom: '', prenom: '', email: null, telephone: null, grade: '', dateEmbauche: null,
  departementId: null, type: 'OFFICIER', specialite: null, niveauAcces: null,
};

/** Sert à créer (/employes/nouveau) et à modifier (/employes/:id/modifier). */
export function EmployeFormulaire() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(
    () => Promise.all([getDepartements(), id ? getEmploye(Number(id)) : Promise.resolve(null)]),
    id,
  );
  if (!donnees) return <Ecran titre={t('menu.personnel')} erreur={erreur}>{null}</Ecran>;
  return <Formulaire key={id ?? 'nouveau'} departements={donnees[0]} employe={donnees[1]} />;
}

const TEXTES = [
  ['matricule', 'text', 'app.matricule'], ['nom', 'text', 'app.nom'], ['prenom', 'text', 'app.prenom'],
  ['email', 'email', 'app.email'], ['telephone', 'tel', 'app.telephone'],
  ['dateEmbauche', 'date', 'staff.dateEmbauche'],
] as const;

function Formulaire({ departements, employe }: { departements: Departement[]; employe: Employe | null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [f, setF] = useState<EmployeInput>(() => (employe ? versEmployeInput(employe) : VIDE));
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const facultatif = (c: string) => c === 'email' || c === 'telephone' || c === 'dateEmbauche';

  const enregistrer = async (e: FormEvent) => {
    e.preventDefault();
    setEnvoi(true);
    try {
      const resultat = employe ? await modifierEmploye(employe.id, f) : await creerEmploye(f);
      navigate(`/employes/${resultat.id}`);
    } catch (refus) {
      setErreur((refus as Error).message);
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={t(employe ? 'app.modifier' : 'staff.nouvelEmploye')} erreur={erreur}>
      <Onglets />
      <form className="carte" onSubmit={enregistrer}>
        <div className="grille">
          <label className="saisie">
            {t('app.type')}
            <select
              value={f.type}
              disabled={employe !== null}
              onChange={(e) => setF({ ...f, type: e.target.value as EmployeInput['type'] })}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{t(`roles.${r}`)}</option>
              ))}
            </select>
          </label>
          <label className="saisie">
            {t('app.grade')}
            <select required value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>
              <option value="">—</option>
              {choixDeGrades(f.grade).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
          {TEXTES.map(([champ, type, cle]) => (
            <label key={champ} className="saisie">
              {t(cle)}
              <input
                type={type}
                required={!facultatif(champ)}
                value={f[champ] ?? ''}
                onChange={(e) => setF({ ...f, [champ]: e.target.value || (facultatif(champ) ? null : '') })}
              />
            </label>
          ))}
          <label className="saisie">
            {t('staff.departement')}
            <select
              value={f.departementId ?? ''}
              required={f.type === 'CHEF_DEPARTEMENT'}
              onChange={(e) => setF({ ...f, departementId: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">—</option>
              {departements.map((d) => (
                <option key={d.id} value={d.id}>{d.nom}</option>
              ))}
            </select>
          </label>
          {f.type === 'OFFICIER' && (
            <label className="saisie">
              {t('staff.specialite')}
              <input value={f.specialite ?? ''} onChange={(e) => setF({ ...f, specialite: e.target.value || null })} />
            </label>
          )}
        </div>
        <div className="rangee">
          <Bouton type="submit" disabled={envoi}>{t('app.enregistrer')}</Bouton>
          <Bouton variante="secondaire" onClick={() => navigate(-1)}>{t('commun.annuler')}</Bouton>
        </div>
      </form>
    </Ecran>
  );
}

export function GestionGrades() {
  const { t } = useTranslation();
  const { donnees, erreur, agir } = useChargement(getEmployes);
  const [grades, setGrades] = useState<Record<number, string>>({});

  return (
    <Ecran titre={t('staff.grades')} erreur={erreur}>
      <Onglets />
      <section className="carte">
        <table className="liste">
          <thead>
            <tr><th>{t('app.matricule')}</th><th>{t('app.nom')}</th><th>{t('app.grade')}</th><th>{t('staff.actions')}</th></tr>
          </thead>
          <tbody>
            {donnees?.map((e) => (
              <tr key={e.id}>
                <td>{e.matricule}</td>
                <td>{e.prenom} {e.nom}</td>
                <td className="saisie">
                  <select
                    aria-label={t('app.grade')}
                    value={grades[e.id] ?? e.grade}
                    onChange={(ev) => setGrades({ ...grades, [e.id]: ev.target.value })}
                  >
                    {choixDeGrades(e.grade).map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <Bouton
                    disabled={!grades[e.id]?.trim() || grades[e.id] === e.grade}
                    onClick={() => void agir(() => modifierEmploye(e.id, { ...versEmployeInput(e), grade: grades[e.id].trim() }))}
                  >
                    {t('app.enregistrer')}
                  </Bouton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Ecran>
  );
}
