interface ChampRechercheProps {
  texte: string;
  valeur: string;
  onChange: (valeur: string) => void;
  autoFocus?: boolean;
}

/** Barre de recherche : loupe + texte indicatif, comme sur la page des affaires. */
export function ChampRecherche({ texte, valeur, onChange, autoFocus }: ChampRechercheProps) {
  return (
    <div className="champ-recherche">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input type="search" placeholder={texte} aria-label={texte} value={valeur} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
