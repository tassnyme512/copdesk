import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { lierPersonne } from '@/services/affairesService';
import type { AffaireDetail } from '@/services/affairesService';
import { listerPersonnes } from '@/services/personnesService';
import type { Personne } from '@/services/personnesService';
import { TYPES_PERSONNE } from '@/shared/constants/enums';
import type { TypePersonne } from '@/shared/constants/enums';
import { Bouton } from '@/shared/ui';
import { ChoixPersonne } from './ChoixPersonne';

interface FormulaireLienProps {
  affaire: AffaireDetail;
  /** La personne qui vient d'être créée pour cette affaire : elle est choisie d'avance. */
  personneId?: number;
  /** Relit l'affaire et ferme le formulaire. */
  onLiee: () => Promise<void>;
  onAnnuler: () => void;
}

/** Lie une personne à l'affaire : on la cherche dans la base, ou on ouvre la page « Nouvelle personne ». */
export function FormulaireLien({ affaire, personneId, onLiee, onAnnuler }: FormulaireLienProps) {
  const { t } = useTranslation();
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [choisie, setChoisie] = useState<Personne | null>(null);
  const [role, setRole] = useState<TypePersonne>('SUSPECT');
  const [remarque, setRemarque] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    listerPersonnes()
      .then((liste) => {
        setPersonnes(liste);
        setChoisie(liste.find((p) => p.id === personneId) ?? null);
      })
      .catch((e: Error) => setErreur(e.message));
  }, [personneId]);

  const lier = (e: FormEvent) => {
    e.preventDefault();
    if (!choisie) return;
    setErreur('');
    setEnvoi(true);
    lierPersonne(affaire.id, choisie.id, role, remarque)
      .then(onLiee)
      .catch((e: Error) => {
        setErreur(e.message);
        setEnvoi(false);
      });
  };

  return (
    <form className="af-lien" onSubmit={lier}>
      <ChoixPersonne
        personnes={personnes}
        dejaLiees={affaire.personnes.map((p) => p.id)}
        choisie={choisie}
        onChoisir={setChoisie}
      />
      {!choisie && (
        // Après l'enregistrement, cette page revient à l'adresse « retour »
        <Link to="/personnes/nouveau" state={{ retour: `/affaires/${affaire.id}` }} className="bouton bouton--secondaire">
          {t('app.nouvellePersonne')}
        </Link>
      )}

      <div className="grille">
        <label className="saisie">
          {t('app.role')}
          <select value={role} onChange={(e) => setRole(e.target.value as TypePersonne)}>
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
      </div>
      {erreur && (
        <p className="af-erreur" role="alert">
          {erreur}
        </p>
      )}
      <div className="af-boutons">
        <Bouton type="submit" disabled={envoi || !choisie}>
          {t('app.ajouter')}
        </Bouton>
        <Bouton variante="secondaire" onClick={onAnnuler}>
          {t('commun.annuler')}
        </Bouton>
      </div>
    </form>
  );
}
