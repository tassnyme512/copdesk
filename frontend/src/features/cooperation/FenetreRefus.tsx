import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import './cooperation.css';

interface FenetreRefusProps {
  /** Référence de la demande à refuser. La page n'affiche la fenêtre que pendant un refus. */
  reference: string;
  onRefuser: (motif: string) => void;
  onAnnuler: () => void;
}

/** Tâche 5.9 : un refus doit être expliqué, le motif est donc obligatoire. */
export function FenetreRefus({ reference, onRefuser, onAnnuler }: FenetreRefusProps) {
  const { t } = useTranslation();
  const id = useId();
  const [motif, setMotif] = useState('');
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAnnuler();
    };
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [onAnnuler]);

  const valider = (e: FormEvent) => {
    e.preventDefault();
    if (!motif.trim()) {
      setErreur(t('cooperation.reponse.motifObligatoire'));
      return;
    }
    onRefuser(motif.trim());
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
        <h2 id={`${id}-titre`}>{t('cooperation.reponse.titreRefus', { reference })}</h2>
        <div className={`champ${erreur ? ' champ--erreur' : ''}`}>
          <label className="champ__titre" htmlFor={`${id}-motif`}>
            {t('cooperation.reponse.motifRefus')}
          </label>
          <textarea
            id={`${id}-motif`}
            className="champ__saisie"
            value={motif}
            autoFocus
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? `${id}-erreur` : undefined}
            onChange={(e) => {
              setMotif(e.target.value);
              setErreur('');
            }}
          />
          <span id={`${id}-erreur`} className="champ__erreur" role={erreur ? 'alert' : undefined}>
            {erreur}
          </span>
        </div>
        <div className="cooperation__boutons">
          <Bouton variante="secondaire" onClick={onAnnuler}>
            {t('commun.annuler')}
          </Bouton>
          <Bouton variante="danger" type="submit">
            {t('cooperation.reponse.confirmerRefus')}
          </Bouton>
        </div>
      </form>
    </div>
  );
}
