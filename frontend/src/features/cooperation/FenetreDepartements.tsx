import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import type { DepartementDuCommissariat } from '@/services/cooperationService';
import './cooperation.css';

interface FenetreDepartementsProps {
  reference: string;
  /** Les départements de son commissariat. */
  departements: DepartementDuCommissariat[];
  /** Noms des départements déjà choisis, cochés à l'ouverture. */
  dejaChoisis: string[];
  onValider: (departementIds: number[]) => void;
  onAnnuler: () => void;
}

/** Tâche 5.10 : après l'acceptation, cocher un ou plusieurs départements. */
export function FenetreDepartements({
  reference,
  departements,
  dejaChoisis,
  onValider,
  onAnnuler,
}: FenetreDepartementsProps) {
  const { t } = useTranslation();
  const id = useId();
  const [coches, setCoches] = useState<Set<number>>(
    () => new Set(departements.filter((d) => dejaChoisis.includes(d.nom)).map((d) => d.id)),
  );
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAnnuler();
    };
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [onAnnuler]);

  const basculer = (departementId: number) => {
    setErreur('');
    setCoches((avant) => {
      const apres = new Set(avant);
      if (apres.has(departementId)) apres.delete(departementId);
      else apres.add(departementId);
      return apres;
    });
  };

  const valider = (e: FormEvent) => {
    e.preventDefault();
    if (coches.size === 0) {
      setErreur(t('cooperation.departements.obligatoire'));
      return;
    }
    onValider([...coches]);
  };

  return (
    <div
      className="fenetre-fond"
      onClick={(e) => {
        if (e.target === e.currentTarget) onAnnuler();
      }}
    >
      <form
        className="fenetre cooperation__formulaire"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-titre`}
        onSubmit={valider}
        noValidate
      >
        <h2 id={`${id}-titre`}>{t('cooperation.departements.titre', { reference })}</h2>
        <fieldset className="cooperation__cases" aria-describedby={`${id}-erreur`}>
          <legend>{t('cooperation.departements.aide')}</legend>
          {departements.length === 0 && <p>{t('cooperation.departements.aucun')}</p>}
          {departements.map((d, i) => (
            <label key={d.id} className="cooperation__case">
              <input
                type="checkbox"
                checked={coches.has(d.id)}
                onChange={() => basculer(d.id)}
                autoFocus={i === 0}
              />
              {d.nom}
            </label>
          ))}
        </fieldset>
        <span id={`${id}-erreur`} className="champ__erreur" role={erreur ? 'alert' : undefined}>
          {erreur}
        </span>
        <div className="cooperation__boutons">
          <Bouton variante="secondaire" onClick={onAnnuler}>
            {t('commun.annuler')}
          </Bouton>
          <Bouton type="submit">{t('cooperation.departements.enregistrer')}</Bouton>
        </div>
      </form>
    </div>
  );
}
