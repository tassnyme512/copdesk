import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { lierPersonne } from '@/services/affairesService';
import type { AffaireDetail } from '@/services/affairesService';
import { listerPersonnes } from '@/services/personnesService';
import type { Personne } from '@/services/personnesService';
import { useAuth } from '@/shared/auth';
import { TYPES_PERSONNE } from '@/shared/constants/enums';
import type { TypePersonne } from '@/shared/constants/enums';
import { Bouton } from '@/shared/ui';

interface PersonnesLieesProps {
  affaire: AffaireDetail;
  /** Relit l'affaire après l'ajout d'une personne. */
  onLiee: () => Promise<void>;
}

/** Les personnes impliquées dans l'affaire, et le formulaire pour en lier une autre. */
export function PersonnesLiees({ affaire, onLiee }: PersonnesLieesProps) {
  const { t } = useTranslation();
  const role = useAuth().utilisateur?.role;
  /** null = le formulaire est fermé. */
  const [personnes, setPersonnes] = useState<Personne[] | null>(null);
  const [personneId, setPersonneId] = useState('');
  const [type, setType] = useState<TypePersonne>('SUSPECT');
  const [remarque, setRemarque] = useState('');
  const [erreur, setErreur] = useState('');

  const voitFiches = role === 'OFFICIER' || role === 'CHEF_DEPARTEMENT';
  const peutLier = affaire.peutTraiter || affaire.peutAffecter;

  const ouvrir = () => {
    setErreur('');
    listerPersonnes()
      .then(setPersonnes)
      .catch((e: Error) => setErreur(e.message));
  };

  const lier = (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    lierPersonne(affaire.id, Number(personneId), type, remarque)
      .then(onLiee)
      .then(() => {
        setPersonnes(null);
        setPersonneId('');
        setRemarque('');
      })
      .catch((e: Error) => setErreur(e.message));
  };

  return (
    <section className="af-panneau">
      <h2>{t('app.personnes')}</h2>
      {affaire.personnes.length === 0 && <p className="af-discret">{t('app.aucun')}</p>}
      <ul className="af-liste">
        {affaire.personnes.map((p) => (
          <li key={p.id} className="af-carte">
            <div>
              <strong>
                <bdi>{voitFiches ? <Link to={`/personnes/${p.id}`}>{p.nom}</Link> : p.nom}</bdi>
              </strong>
              <small>
                {t(`app.rolesPersonne.${p.role}`)}
                {p.remarque && (
                  <>
                    {' · '}
                    <bdi>{p.remarque}</bdi>
                  </>
                )}
              </small>
            </div>
          </li>
        ))}
      </ul>
      {erreur && (
        <p className="af-erreur" role="alert">
          {erreur}
        </p>
      )}

      {peutLier && !personnes && (
        <Bouton variante="secondaire" onClick={ouvrir}>
          {t('app.lierPersonne')}
        </Bouton>
      )}
      {peutLier && personnes && (
        <form className="rangee" onSubmit={lier}>
          <label className="saisie">
            {t('app.personne')}
            <select required value={personneId} onChange={(e) => setPersonneId(e.target.value)}>
              <option value="">—</option>
              {personnes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.prenom} {p.nom}
                </option>
              ))}
            </select>
          </label>
          <label className="saisie">
            {t('app.role')}
            <select value={type} onChange={(e) => setType(e.target.value as TypePersonne)}>
              {TYPES_PERSONNE.map((r) => (
                <option key={r} value={r}>
                  {t(`app.rolesPersonne.${r}`)}
                </option>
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
  );
}
