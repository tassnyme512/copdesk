import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import './ui.css';

interface ChampProps extends InputHTMLAttributes<HTMLInputElement> {
  titre: string;
  erreur?: string;
}

/** Un titre, une zone de saisie et un message d'erreur en dessous. */
export function Champ({ titre, erreur, id, className = '', ...reste }: ChampProps) {
  const idAuto = useId();
  const idChamp = id ?? idAuto;
  const idErreur = `${idChamp}-erreur`;

  return (
    <div className={`champ ${erreur ? 'champ--erreur' : ''} ${className}`.trim()}>
      <label className="champ__titre" htmlFor={idChamp}>
        {titre}
      </label>
      <input
        id={idChamp}
        className="champ__saisie"
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : undefined}
        {...reste}
      />
      <span id={idErreur} className="champ__erreur" role={erreur ? 'alert' : undefined}>
        {erreur}
      </span>
    </div>
  );
}
