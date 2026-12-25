import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';

interface ZoneTexteProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  titre: string;
  erreur?: string;
}

/** Comme Champ, mais sur plusieurs lignes. */
export function ZoneTexte({ titre, erreur, ...reste }: ZoneTexteProps) {
  const id = useId();

  return (
    <div className={`champ ${erreur ? 'champ--erreur' : ''}`.trim()}>
      <label className="champ__titre" htmlFor={id}>
        {titre}
      </label>
      <textarea
        id={id}
        className="champ__saisie"
        aria-invalid={erreur ? true : undefined}
        aria-describedby={`${id}-erreur`}
        {...reste}
      />
      <span id={`${id}-erreur`} className="champ__erreur" role={erreur ? 'alert' : undefined}>
        {erreur}
      </span>
    </div>
  );
}
