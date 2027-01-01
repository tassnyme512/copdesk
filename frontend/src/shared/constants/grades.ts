/**
 * Les grades, du plus bas au plus haut : mêmes valeurs que Grades.java.
 * À partir de « Inspecteur », un employé voit les données sensibles des personnes.
 */
export const GRADES = [
  'Agent',
  'Brigadier',
  'Inspecteur',
  'Inspecteur principal',
  'Lieutenant',
  'Capitaine',
  'Commandant',
  'Commissaire',
  'Commissaire principal',
  'Administrateur',
] as const;

/** Les grades proposés dans une liste, avec le grade actuel s'il n'en fait pas partie (ancienne donnée). */
export function choixDeGrades(actuel?: string | null): string[] {
  return actuel && !GRADES.some((g) => g.toLowerCase() === actuel.trim().toLowerCase())
    ? [actuel, ...GRADES]
    : [...GRADES];
}
