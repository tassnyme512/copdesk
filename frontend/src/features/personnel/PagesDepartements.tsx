import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import {
  creerDepartement,
  designerChefDepartement,
  getCommissariats,
  getDepartement,
  getDepartements,
  getOfficiersDepartement,
  modifierDepartement,
  supprimerDepartement,
} from '@/services/departementService';
import type { Departement } from '@/services/departementService';
import { getEmployes, modifierEmploye, versEmployeInput } from '@/services/employeService';
import type { Employe } from '@/services/employeService';
import { useAuth } from '@/shared/auth';
import { Bouton, Ecran, FenetreConfirmation } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';
import { Onglets } from './Onglets';

const nomComplet = (e: Employe) => `${e.prenom} ${e.nom}`;

export function DepartementAdmin() {
  const { t } = useTranslation();
  const admin = useAuth().utilisateur?.role === 'ADMINISTRATEUR';
  const { donnees, erreur, agir } = useChargement(() =>
    Promise.all([getDepartements(), getEmployes(), admin ? getCommissariats() : Promise.resolve([])]),
  );
  const [departements, employes, commissariats] = donnees ?? [[], [], []];
  const [nom, setNom] = useState('');
  const [commissariatId, setCommissariatId] = useState('');
  const [description, setDescription] = useState('');
  const [aSupprimer, setASupprimer] = useState<Departement | null>(null);

  const creer = async (e: FormEvent) => {
    e.preventDefault();
    const choisi = Number(commissariatId || commissariats[0]?.id);
    if (await agir(() => creerDepartement({ nom, description: description || null, commissariatId: choisi }))) {
      setNom('');
      setDescription('');
    }
  };

  return (
    <Ecran titre={t('staff.departements')} erreur={erreur}>
      <Onglets />
      {admin && (
        <form className="carte rangee" onSubmit={creer}>
          <label className="saisie">
            {t('app.nom')}
            <input required value={nom} onChange={(e) => setNom(e.target.value)} />
          </label>
          <label className="saisie">
            {t('app.description')}
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label className="saisie">
            {t('staff.commissariat')}
            <select required value={commissariatId || commissariats[0]?.id || ''} onChange={(e) => setCommissariatId(e.target.value)}>
              {commissariats.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
          </label>
          <Bouton type="submit">{t('app.ajouter')}</Bouton>
        </form>
      )}
      <section className="carte">
        <table className="liste">
          <thead>
            <tr>
              <th>{t('app.nom')}</th>
              <th>{t('app.description')}</th>
              {admin && <th>{t('staff.commissariat')}</th>}
              <th>{t('staff.chef')}</th>
              <th>{t('staff.effectif')}</th>
              {admin && <th>{t('staff.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {departements.map((d) => {
              const membres = employes.filter((e) => e.departement?.id === d.id);
              const chef = membres.find((e) => e.id === d.chefDepartementId);
              return (
                <tr key={d.id}>
                  <td><Link to={`/departements/${d.id}`}>{d.nom}</Link></td>
                  <td>{d.description ?? '—'}</td>
                  {admin && <td>{commissariats.find((c) => c.id === d.commissariatId)?.nom ?? '—'}</td>}
                  <td>{chef ? nomComplet(chef) : '—'}</td>
                  <td>{membres.length}</td>
                  {admin && (
                    <td><Bouton variante="danger" onClick={() => setASupprimer(d)}>{t('staff.supprimer')}</Bouton></td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <FenetreConfirmation
        danger
        ouverte={aSupprimer !== null}
        texte={t('staff.confirmerSuppression', { nom: aSupprimer?.nom })}
        onAnnuler={() => setASupprimer(null)}
        onConfirmer={() => {
          const cible = aSupprimer!;
          setASupprimer(null);
          void agir(() => supprimerDepartement(cible.id));
        }}
      />
    </Ecran>
  );
}

/** Fiche d'un département : informations, chef et membres. */
export function DepartementDetail() {
  const id = Number(useParams().id);
  const { t } = useTranslation();
  const { donnees, erreur, agir } = useChargement(() => Promise.all([getDepartement(id), getEmployes()]), id);
  if (!donnees) return <Ecran titre={t('staff.departement')} erreur={erreur}>{null}</Ecran>;
  return <Fiche key={id} departement={donnees[0]} employes={donnees[1]} erreur={erreur} agir={agir} />;
}

function Fiche({ departement, employes, erreur, agir }: {
  departement: Departement;
  employes: Employe[];
  erreur: string;
  agir: (action: () => Promise<unknown>) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const admin = useAuth().utilisateur?.role === 'ADMINISTRATEUR';
  const [nom, setNom] = useState(departement.nom);
  const [description, setDescription] = useState(departement.description ?? '');
  const [ajout, setAjout] = useState('');
  const [aRetirer, setARetirer] = useState<Employe | null>(null);
  const membres = employes.filter((e) => e.departement?.id === departement.id);
  const chefs = membres.filter((e) => e.type === 'CHEF_DEPARTEMENT' || e.type === 'OFFICIER');
  const autres = employes.filter((e) => e.departement?.id !== departement.id);
  const deplacer = (e: Employe, departementId: number | null) =>
    agir(() => modifierEmploye(e.id, { ...versEmployeInput(e), departementId }));

  return (
    <Ecran titre={departement.nom} erreur={erreur}>
      <Onglets />
      <section className="carte">
        {admin ? (
          <form
            className="rangee"
            onSubmit={(e) => {
              e.preventDefault();
              void agir(() => modifierDepartement(departement.id, { nom, description: description || null }));
            }}
          >
            <label className="saisie">
              {t('app.nom')}
              <input required value={nom} onChange={(e) => setNom(e.target.value)} />
            </label>
            <label className="saisie">
              {t('app.description')}
              <input value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <Bouton type="submit">{t('app.enregistrer')}</Bouton>
          </form>
        ) : (
          <p>{departement.description ?? '—'}</p>
        )}
        <label className="saisie">
          {t('staff.chef')}
          <select
            value={departement.chefDepartementId ?? ''}
            disabled={chefs.length === 0}
            onChange={(e) => {
              const choisi = chefs.find((c) => c.id === Number(e.target.value));
              if (choisi && window.confirm(t('staff.confirmerChef', { nom: nomComplet(choisi) }))) {
                void agir(() => designerChefDepartement(departement.id, { employeId: choisi.id }));
              }
            }}
          >
            <option value="">—</option>
            {chefs.map((c) => (
              <option key={c.id} value={c.id}>{nomComplet(c)}</option>
            ))}
          </select>
        </label>
        {chefs.length === 0 && <p>{t('staff.aucunChefPossible')}</p>}
      </section>

      <section className="carte">
        <h2>{t('staff.membres')}</h2>
        <p><Link to={`/departements/${departement.id}/equipe`}>{t('staff.voirOfficiers')}</Link></p>
        <table className="liste">
          <thead>
            <tr><th>{t('app.nom')}</th><th>{t('app.matricule')}</th><th>{t('app.grade')}</th>{admin && <th>{t('staff.actions')}</th>}</tr>
          </thead>
          <tbody>
            {membres.map((m) => (
              <tr key={m.id}>
                <td>{nomComplet(m)}</td>
                <td>{m.matricule}</td>
                <td>{m.grade}</td>
                {admin && (
                  <td><Bouton variante="secondaire" onClick={() => setARetirer(m)}>{t('staff.retirer')}</Bouton></td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {membres.length === 0 && <p>{t('app.aucun')}</p>}
        {admin && (
          <form
            className="rangee"
            onSubmit={(e) => {
              e.preventDefault();
              const choisi = autres.find((a) => a.id === Number(ajout));
              if (choisi) void deplacer(choisi, departement.id).then((ok) => ok && setAjout(''));
            }}
          >
            <label className="saisie">
              {t('staff.ajouterMembre')}
              <select required value={ajout} onChange={(e) => setAjout(e.target.value)}>
                <option value="">—</option>
                {autres.map((a) => (
                  <option key={a.id} value={a.id}>{nomComplet(a)}</option>
                ))}
              </select>
            </label>
            <Bouton type="submit">{t('app.ajouter')}</Bouton>
          </form>
        )}
      </section>
      <FenetreConfirmation
        ouverte={aRetirer !== null}
        texte={t('staff.confirmerRetrait', { nom: aRetirer ? nomComplet(aRetirer) : '' })}
        onAnnuler={() => setARetirer(null)}
        onConfirmer={() => {
          const cible = aRetirer!;
          setARetirer(null);
          void deplacer(cible, null);
        }}
      />
    </Ecran>
  );
}

export function EquipeDepartement() {
  const id = Number(useParams().id);
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(() => Promise.all([getDepartement(id), getOfficiersDepartement(id)]), id);
  const [departement, officiers] = donnees ?? [null, []];

  return (
    <Ecran titre={departement?.nom ?? t('staff.departement')} erreur={erreur}>
      <p><Link to={`/departements/${id}`}>{t('staff.retour')}</Link></p>
      <section className="carte">
        <table className="liste">
          <thead>
            <tr><th>{t('app.nom')}</th><th>{t('app.matricule')}</th><th>{t('app.grade')}</th></tr>
          </thead>
          <tbody>
            {officiers.map((o) => (
              <tr key={o.id}><td>{o.prenom} {o.nom}</td><td>{o.matricule}</td><td>{o.grade}</td></tr>
            ))}
          </tbody>
        </table>
        {donnees && officiers.length === 0 && <p>{t('app.aucun')}</p>}
      </section>
    </Ecran>
  );
}
