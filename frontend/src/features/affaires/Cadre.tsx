import type { ReactNode } from 'react';
import { CadrePage } from '@/shared/ui';
import '@/shared/ui/ecrans.css';
import './affaires.css';

interface CadreProps {
  titre: string;
  sousTitre: ReactNode;
  /** Les boutons à côté du titre. */
  boutons?: ReactNode;
  children: ReactNode;
}

/** Le cadre commun (lot 5) avec le titre et les boutons des écrans des affaires. */
export function Cadre({ titre, sousTitre, boutons, children }: CadreProps) {
  return (
    <CadrePage>
      <div className="af-page">
        <div className="af-entete">
          <div>
            <h1 className="af-titre">{titre}</h1>
            <p className="af-sous-titre">{sousTitre}</p>
          </div>
          {boutons && <div className="af-boutons">{boutons}</div>}
        </div>
        {children}
      </div>
    </CadrePage>
  );
}
