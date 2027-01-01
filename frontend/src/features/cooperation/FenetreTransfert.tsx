import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Demande } from '@/services/cooperationService';
import { Bouton } from '@/shared/ui';
import './cooperation.css';

interface FenetreTransfertProps {
  /** Demande acceptée dont l'affaire change de commissariat. */
  demande: Demande;
  onTransferer: (departementId: number) => void;
  onAnnuler: () => void;
}

/** F5 : l'affaire passe à l'un des départements choisis par le commissariat partenaire. */
export function FenetreTransfert({ demande, onTransferer, onAnnuler }: FenetreTransfertProps) {
  const { t } = useTranslation();
  const id = useId();
  const [departementId, setDepartementId] = useState(demande.departementsImpliques[0]?.id ?? 0);

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAnnuler();
    };
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [onAnnuler]);

  const valider = (e: FormEvent) => {
    e.preventDefault();
    if (departementId) onTransferer(departementId);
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
      >
        <h2 id={`${id}-titre`}>{t('cooperation.transfert.titre', { affaire: demande.affaire })}</h2>
        <p>{t('cooperation.transfert.texte', { commissariat: demande.commissariat })}</p>
        <div className="champ">
          <label className="champ__titre" htmlFor={`${id}-departement`}>
            {t('cooperation.transfert.departement')}
          </label>
          <select
            id={`${id}-departement`}
            className="champ__saisie"
            value={departementId}
            autoFocus
            onChange={(e) => setDepartementId(Number(e.target.value))}
          >
            {demande.departementsImpliques.map((d) => (
              <option key={d.id} value={d.id}>
                {d.libelle}
              </option>
            ))}
          </select>
        </div>
        <div className="cooperation__boutons">
          <Bouton variante="secondaire" onClick={onAnnuler}>
            {t('commun.annuler')}
          </Bouton>
          <Bouton type="submit">{t('cooperation.transfert.confirmer')}</Bouton>
        </div>
      </form>
    </div>
  );
}
