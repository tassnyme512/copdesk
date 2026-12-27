import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import {
  affecterOfficiers,
  ajouterProcedure,
  archiverAffaire,
  cloturerAffaire,
  lierPersonne,
  lireAffaire,
} from '@/services/affairesService';
import type { DetailAffaire } from '@/services/affairesService';
import { listerPersonnes } from '@/services/personnesService';
import type { Personne } from '@/services/personnesService';
import { useAuth } from '@/shared/auth';
import { TYPES_PERSONNE, TYPES_PROCEDURE } from '@/shared/constants/enums';
import type { TypeProcedure } from '@/shared/constants/enums';
import { Bouton, Ecran, PastilleStatut } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

export function PageDetailAffaire() {
  const id = Number(useParams().id);
  const { t } = useTranslation();
  const { donnees, erreur, agir } = useChargement(() => lireAffaire(id), id);

  if (!donnees) return <Ecran titre={t('app.affaire')} erreur={erreur}>{null}</Ecran>;
  return <Detail key={id} id={id} d={donnees} erreur={erreur} agir={agir} />;
}

interface Props {
  id: number;
  d: DetailAffaire;
  erreur: string;
  agir: (action: () => Promise<unknown>) => Promise<boolean>;
}

function Detail({ id, d, erreur, agir }: Props) {
  const { t, i18n } = useTranslation();
  const { utilisateur } = useAuth();
  const ouverte = d.affaire.statut === 'OUVERTE' || d.affaire.statut === 'EN_ENQUETE';
  const peutLier = ouverte && (d.peutTraiter || d.peutAffecter);
  const [choisis, setChoisis] = useState(d.officiers.map((o) => o.id));
  const [type, setType] = useState<TypeProcedure>('PLAINTE');
  const [texte, setTexte] = useState('');
  const [vise, setVise] = useState('');
  const [remarque, setRemarque] = useState('');
  const [personnes, setPersonnes] = useState<Personne[] | null>(null);
  const [personne, setPersonne] = useState('');
  const [role, setRole] = useState<string>('SUSPECT');
  const voitPersonnes = utilisateur?.role === 'OFFICIER' || utilisateur?.role === 'CHEF_DEPARTEMENT';

  return (
    <Ecran titre={d.affaire.reference} erreur={erreur}>
      <div className="detail">
      <div>
      <section className="carte">
        <p>{d.affaire.description}</p>
        <p>
          <PastilleStatut statut={d.affaire.statut} /> · {d.affaire.departement ?? '—'} · {d.affaire.dateCreation}
        </p>
        <div className="rangee">
          {d.peutTraiter && (
            <Bouton variante="danger" onClick={() => window.confirm(t('app.confirmerCloture')) && void agir(() => cloturerAffaire(id))}>
              {t('app.cloturer')}
            </Bouton>
          )}
          {d.peutArchiver && <Bouton onClick={() => void agir(() => archiverAffaire(id))}>{t('app.archiver')}</Bouton>}
        </div>
      </section>

      <section className="carte">
        <h2>{t('app.officiers')}</h2>
        {d.peutAffecter ? (
          <>
            {d.equipe.map((o) => (
              <label key={o.id} className="rangee">
                <input
                  type="checkbox"
                  checked={choisis.includes(o.id)}
                  onChange={(e) => setChoisis(e.target.checked ? [...choisis, o.id] : choisis.filter((c) => c !== o.id))}
                />
                {o.nom} ({o.role})
              </label>
            ))}
            <Bouton onClick={() => void agir(() => affecterOfficiers(id, choisis))}>{t('app.affecter')}</Bouton>
          </>
        ) : (
          <p>{d.officiers.map((o) => o.nom).join(', ') || t('app.aucun')}</p>
        )}
      </section>

      <section className="carte">
        <h2>{t('app.procedures')}</h2>
        {d.procedures.length === 0 && <p>{t('app.aucun')}</p>}
        {d.procedures.map((p) => (
          <p key={p.id}>
            <strong>{t(`app.types.${p.type}`)}</strong> · {new Date(p.date).toLocaleString(i18n.language)}
            {p.officier && ` · ${t('plus.redigePar', { nom: p.officier })}`}
            {p.personne && ` · ${t('plus.concerne', { nom: p.personne })}`}
            <br />
            {p.description}
          </p>
        ))}
        {d.peutTraiter && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void agir(() => ajouterProcedure(id, type, texte, vise ? Number(vise) : null)).then((ok) => ok && setTexte(''));
            }}
          >
            <div className="grille">
              <label className="saisie">
                {t('app.type')}
                <select value={type} onChange={(e) => setType(e.target.value as TypeProcedure)}>
                  {TYPES_PROCEDURE.map((v) => (
                    <option key={v} value={v}>{t(`app.types.${v}`)}</option>
                  ))}
                </select>
              </label>
              <label className="saisie">
                {t('app.personne')}
                <select required={type === 'ARRESTATION'} value={vise} onChange={(e) => setVise(e.target.value)}>
                  <option value="">—</option>
                  {d.personnes.map((p) => (
                    <option key={p.id} value={p.id}>{p.nom}</option>
                  ))}
                </select>
              </label>
              <label className="saisie">
                {t('app.description')}
                <textarea required rows={3} maxLength={4000} value={texte} onChange={(e) => setTexte(e.target.value)} />
              </label>
            </div>
            <div className="rangee"><Bouton type="submit">{t('app.ajouter')}</Bouton></div>
          </form>
        )}
      </section>

      </div>
      <section className="carte">
        <h2>{t('app.personnes')}</h2>
        {d.personnes.length === 0 && <p>{t('app.aucun')}</p>}
        {d.personnes.map((p) => (
          <p key={p.id}>
            {voitPersonnes ? <Link to={`/personnes/${p.id}`}>{p.nom}</Link> : p.nom} · {t(`app.rolesPersonne.${p.role}`)} · {p.date}
            {p.remarque && ` · ${p.remarque}`}
          </p>
        ))}
        {peutLier && personnes === null && (
          <Bouton variante="secondaire" onClick={() => void agir(async () => setPersonnes(await listerPersonnes()))}>
            {t('app.lierPersonne')}
          </Bouton>
        )}
        {peutLier && personnes && (
          <form
            className="rangee"
            onSubmit={(e) => {
              e.preventDefault();
              void agir(() => lierPersonne(id, Number(personne), role, remarque)).then((ok) => ok && setPersonnes(null));
            }}
          >
            <label className="saisie">
              {t('app.personne')}
              <select required value={personne} onChange={(e) => setPersonne(e.target.value)}>
                <option value="">—</option>
                {personnes.map((p) => (
                  <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>
                ))}
              </select>
            </label>
            <label className="saisie">
              {t('app.role')}
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                {TYPES_PERSONNE.map((r) => (
                  <option key={r} value={r}>{t(`app.rolesPersonne.${r}`)}</option>
                ))}
              </select>
            </label>
            <label className="saisie">
              {t('plus.remarque')}
              <input maxLength={500} value={remarque} onChange={(e) => setRemarque(e.target.value)} />
            </label>
            <Bouton type="submit">{t('app.ajouter')}</Bouton>
          </form>
        )}
      </section>
      </div>
    </Ecran>
  );
}
