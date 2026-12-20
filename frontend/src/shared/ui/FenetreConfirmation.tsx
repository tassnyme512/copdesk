import { useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from './Bouton';
import './ui.css';

interface FenetreConfirmationProps {
  ouverte: boolean;
  texte: string;
  /** Appelé seulement quand l'utilisateur clique sur « Confirmer ». */
  onConfirmer: () => void;
  /** « Annuler », la touche Échap ou un clic à côté ferment la fenêtre sans rien faire d'autre. */
  onAnnuler: () => void;
  /** Bouton « Confirmer » en rouge, pour une action qu'on ne peut pas défaire. */
  danger?: boolean;
}

/** Un texte, un bouton « Confirmer » et un bouton « Annuler ». */
export function FenetreConfirmation({
  ouverte,
  texte,
  onConfirmer,
  onAnnuler,
  danger = false,
}: FenetreConfirmationProps) {
  const { t } = useTranslation();
  const idTexte = useId();

  useEffect(() => {
    if (!ouverte) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAnnuler();
    };
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [ouverte, onAnnuler]);

  if (!ouverte) return null;

  return (
    <div
      className="fenetre-fond"
      onClick={(e) => {
        if (e.target === e.currentTarget) onAnnuler();
      }}
    >
      <div className="fenetre" role="alertdialog" aria-modal="true" aria-labelledby={idTexte}>
        <p id={idTexte} className="fenetre__texte">
          {texte}
        </p>
        <div className="fenetre__actions">
          <Bouton variante="secondaire" onClick={onAnnuler} autoFocus>
            {t('commun.annuler')}
          </Bouton>
          <Bouton variante={danger ? 'danger' : 'principal'} onClick={onConfirmer}>
            {t('commun.confirmer')}
          </Bouton>
        </div>
      </div>
    </div>
  );
}
