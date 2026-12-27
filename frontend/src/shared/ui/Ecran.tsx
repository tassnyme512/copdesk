import type { ReactNode } from 'react';
import { CadrePage } from './CadrePage';
import './ecrans.css';

/** Un écran complet : barre de navigation, titre et message d'erreur. */
export function Ecran({ titre, erreur, children }: { titre: string; erreur?: string; children: ReactNode }) {
  return (
    <CadrePage>
      <h1 className="ecran-titre">{titre}</h1>
      {erreur && (
        <p role="alert" className="message-erreur">
          {erreur}
        </p>
      )}
      {children}
    </CadrePage>
  );
}
