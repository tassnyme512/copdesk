/** Icônes de la recherche et des listes, comme sur la maquette. La couleur vient du texte. */
const attributs = {
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.67,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function IconeRecherche() {
  return (
    <svg {...attributs}>
      <circle cx="9.17" cy="9.17" r="6.67" />
      <path d="M17.5 17.5L13.9 13.9" />
    </svg>
  );
}

export function IconeChevron() {
  return (
    <svg {...attributs}>
      <path d="M5 7.5L10 12.5L15 7.5" />
    </svg>
  );
}
