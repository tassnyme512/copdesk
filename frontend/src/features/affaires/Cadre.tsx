import type { ReactNode } from 'react';
import type { RoleCompte } from '@/shared/constants/enums';
import { BarreNavigation } from '@/shared/ui';
import './affaires.css';

interface CadreProps {
  role: RoleCompte | null;
  titre: string;
  sousTitre: ReactNode;
  /** Les boutons à côté du titre. */
  boutons?: ReactNode;
  children: ReactNode;
}

/** Le fond, la barre du haut et le titre, communs à tous les écrans des affaires. */
export function Cadre({ role, titre, sousTitre, boutons, children }: CadreProps) {
  return (
    <div className="af-page">
      <div className="af-barre-lumineuse" aria-hidden="true" />
      <div className="af-conteneur">
        <BarreNavigation role={role ?? 'OFFICIER'} onDeconnexion={() => undefined} />

        <main>
          <div className="af-entete">
            <div>
              <h1 className="af-titre">{titre}</h1>
              <p className="af-sous-titre">{sousTitre}</p>
            </div>
            {boutons && <div className="af-boutons">{boutons}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
