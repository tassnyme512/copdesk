import type { ButtonHTMLAttributes } from 'react';
import './ui.css';

export type VarianteBouton = 'principal' | 'secondaire' | 'danger';

interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBouton;
}

/** Bouton commun : principal (par défaut), secondaire ou danger. */
export function Bouton({ variante = 'principal', className = '', type = 'button', ...reste }: BoutonProps) {
  return <button type={type} className={`bouton bouton--${variante} ${className}`.trim()} {...reste} />;
}
