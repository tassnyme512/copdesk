import type { ReactNode } from 'react';
import type { RoleCompte } from '@/shared/constants/enums';
import { BarreNavigation } from './BarreNavigation';
import './ui.css';

interface CadrePageProps {
  role?: RoleCompte;
  nom?: string;
  onDeconnexion?: () => void;
  children: ReactNode;
}

/** Cadre d'un écran, comme sur la maquette : fond, barre lumineuse, marges et barre de navigation. */
export function CadrePage({ role, nom, onDeconnexion, children }: CadrePageProps) {
  return (
    <div className="cadre-page">
      <div className="cadre-page__lumiere" aria-hidden="true" />
      <div className="cadre-page__conteneur">
        <BarreNavigation role={role} nom={nom} onDeconnexion={onDeconnexion} />
        <main>{children}</main>
      </div>
    </div>
  );
}
