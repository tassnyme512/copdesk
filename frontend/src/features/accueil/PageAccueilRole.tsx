import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { listerAffaires, suivreOfficiers } from '@/services/affairesService';
import type { Affaire } from '@/services/affairesService';
import { lireJournal } from '@/services/auditService';
import { listerComptes } from '@/services/compteService';
import { listerDemandes } from '@/services/cooperationService';
import { getEmployes } from '@/services/employeService';
import { lireStatistiques } from '@/services/statistiquesService';
import { useAuth } from '@/shared/auth';
import { Ecran, PastilleStatut } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

/** L'accueil de chaque rôle, d'après la maquette Figma, avec les seules données de l'UML. */
export function PageAccueilRole() {
  const role = useAuth().utilisateur?.role;
  if (role === 'ADMINISTRATEUR') return <Admin />;
  if (role === 'CHEF_COMMISSARIAT') return <ChefCommissariat />;
  if (role === 'CHEF_DEPARTEMENT') return <ChefDepartement />;
  return <Officier />;
}

const enCours = (a: Affaire) => a.statut === 'OUVERTE' || a.statut === 'EN_ENQUETE';

function Chiffres({ valeurs }: { valeurs: [string, number | string][] }) {
  return (
    <div className="chiffres">
      {valeurs.map(([titre, n]) => (
        <section key={titre} className="carte">
          {titre}
          <span className="chiffre">{n}</span>
        </section>
      ))}
    </div>
  );
}

function TableAffaires({ titre, affaires }: { titre: string; affaires: Affaire[] }) {
  const { t } = useTranslation();
  return (
    <section className="carte">
      <h2>{titre}</h2>
      <table className="liste">
        <thead>
          <tr>
            <th>{t('accueil.numero')}</th><th>{t('app.description')}</th><th>{t('staff.departement')}</th>
            <th>{t('accueil.statut')}</th><th>{t('accueil.ouverteLe')}</th>
          </tr>
        </thead>
        <tbody>
          {affaires.slice(0, 6).map((a) => (
            <tr key={a.id}>
              <td><Link to={`/affaires/${a.id}`}><bdi>{a.reference}</bdi></Link></td>
              <td>{a.description}</td>
              <td>{a.departement ?? '—'}</td>
              <td><PastilleStatut statut={a.statut} /></td>
              <td>{a.dateCreation}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {affaires.length === 0 && <p>{t('app.aucun')}</p>}
    </section>
  );
}

function Barres({ titre, valeurs }: { titre: string; valeurs: [string, number][] }) {
  const { t } = useTranslation();
  const max = Math.max(1, ...valeurs.map(([, n]) => n));
  return (
    <section className="carte">
      <h2>{titre}</h2>
      {valeurs.length === 0 && <p>{t('app.aucun')}</p>}
      {valeurs.map(([nom, n]) => (
        <div key={nom} className="barre-valeur">
          <span>{nom}</span>
          <strong>{n}</strong>
          <meter min={0} max={max} value={n} aria-label={nom} />
        </div>
      ))}
    </section>
  );
}

function Cadre({ titre, sousTitre, erreur, children }: { titre: string; sousTitre: string; erreur: string; children: ReactNode }) {
  return (
    <Ecran titre={titre} erreur={erreur}>
      <p className="sous-titre">{sousTitre}</p>
      {children}
    </Ecran>
  );
}

function Admin() {
  const { t, i18n } = useTranslation();
  const { donnees, erreur } = useChargement(() => Promise.all([lireStatistiques(), listerComptes(), lireJournal(0, 5)]));
  return (
    <Cadre titre={t('accueil.tableau')} sousTitre={t('accueil.sousTableau')} erreur={erreur}>
      {donnees && (
        <>
          <Chiffres valeurs={[
            [t('app.totaux.affaires'), donnees[0].totaux.affaires],
            [t('app.totaux.employes'), donnees[0].totaux.employes],
            [t('app.totaux.departements'), donnees[0].totaux.departements],
            [t('accueil.comptesActifs'), donnees[1].filter((c) => c.actif).length],
          ]} />
          <div className="deux-colonnes">
            <Barres titre={t('app.parStatut')} valeurs={Object.entries(donnees[0].parStatut).map(([c, n]) => [t(`statuts.${c}`), n])} />
            <Barres titre={t('app.parDepartement')} valeurs={Object.entries(donnees[0].parDepartement)} />
          </div>
          <section className="carte">
            <h2>{t('accueil.activite')}</h2>
            <table className="liste">
              <tbody>
                {donnees[2].lignes.map((l) => (
                  <tr key={l.id}>
                    <td>{new Date(l.dateAction).toLocaleString(i18n.language)}</td>
                    <td>{l.auteur ?? '—'}</td>
                    <td>{t(`audit.actions.${l.action}`, { defaultValue: l.action })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p><Link to="/audit">{t('accueil.voirAudit')}</Link></p>
          </section>
        </>
      )}
    </Cadre>
  );
}

function ChefCommissariat() {
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(() => Promise.all([listerAffaires(), getEmployes(), listerDemandes()]));
  const [affaires, employes, demandes] = donnees ?? [[], [], []];
  return (
    <Cadre titre={t('accueil.tableau')} sousTitre={t('accueil.sousCommissariat')} erreur={erreur}>
      <Chiffres valeurs={[
        [t('accueil.affairesEnCours'), affaires.filter(enCours).length],
        [t('app.totaux.employes'), employes.length],
        [t('accueil.cooperationsAttente'), demandes.filter((d) => d.sens === 'RECUE' && d.statut === 'EN_ATTENTE').length],
      ]} />
      <TableAffaires titre={t('accueil.affairesRecentes')} affaires={affaires} />
    </Cadre>
  );
}

function ChefDepartement() {
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(() => Promise.all([listerAffaires(), suivreOfficiers()]));
  const [affaires, suivi] = donnees ?? [[], []];
  const confiees = new Set(suivi.flatMap((s) => s.affaires.map((a) => a.id)));
  const aAffecter = affaires.filter((a) => enCours(a) && !confiees.has(a.id));
  return (
    <Cadre titre={t('accueil.monDepartement')} sousTitre={t('accueil.sousDepartement')} erreur={erreur}>
      <Chiffres valeurs={[
        [t('accueil.affairesDepartement'), affaires.length],
        [t('accueil.officiers'), suivi.length],
        [t('accueil.aAffecter'), aAffecter.length],
      ]} />
      <section className="carte">
        <h2>{t('accueil.parOfficier')}</h2>
        <table className="liste">
          <thead>
            <tr><th>{t('app.nom')}</th><th>{t('accueil.affairesEnCours')}</th><th>{t('plus.avancement')}</th></tr>
          </thead>
          <tbody>
            {suivi.map((s) => {
              const finies = s.affaires.filter((a) => !enCours(a)).length;
              return (
                <tr key={s.officierId}>
                  <td>{s.officier}</td>
                  <td>{s.affaires.length - finies}</td>
                  <td>{t('accueil.terminees', { finies, total: s.affaires.length })}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {donnees && suivi.length === 0 && <p>{t('app.aucun')}</p>}
      </section>
      {aAffecter.length > 0 && (
        <section className="carte">
          <h2>{t('accueil.aAffecter')}</h2>
          {aAffecter.map((a) => (
            <p key={a.id} className="rangee">
              <span><bdi>{a.reference}</bdi> · {a.description}</span>
              <Link className="bouton bouton--principal" to={`/affaires/${a.id}`}>{t('app.affecter')}</Link>
            </p>
          ))}
        </section>
      )}
    </Cadre>
  );
}

function Officier() {
  const { t } = useTranslation();
  const prenom = useAuth().utilisateur?.prenom ?? '';
  const { donnees, erreur } = useChargement(listerAffaires);
  const affaires = donnees ?? [];
  return (
    <Cadre titre={t('accueil.bonjour', { prenom })} sousTitre={t('accueil.sousOfficier')} erreur={erreur}>
      <Chiffres valeurs={[
        [t('accueil.mesAffaires'), affaires.length],
        [t('accueil.affairesEnCours'), affaires.filter(enCours).length],
        [t('accueil.cloturees'), affaires.filter((a) => !enCours(a)).length],
      ]} />
      <TableAffaires titre={t('accueil.mesRecentes')} affaires={affaires} />
    </Cadre>
  );
}
