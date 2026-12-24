import type { StatutAffaire } from '@/shared/constants/enums';

export const CATEGORIES = ['VIOLENCE', 'VOL', 'ACCIDENT'] as const;
export type CategorieAffaire = (typeof CATEGORIES)[number];

/** Les exemples existent dans les deux langues pour ressembler aux deux maquettes. */
interface TexteExemple {
  fr: string;
  ar: string;
}

export interface AffaireExemple {
  reference: string;
  description: TexteExemple;
  /** Dans la maquette, mais pas encore dans la table « affaire ». */
  categorie: CategorieAffaire;
  statut: StatutAffaire;
  /** Dans la maquette, mais pas encore dans la table « affaire » (qui a seulement date_creation). */
  echeance: string;
  /** Échéance dépassée : affichée en rouge. */
  enRetard: boolean;
  departement: TexteExemple;
}

const POLICE_JUDICIAIRE: TexteExemple = { fr: 'Police judiciaire', ar: 'الشرطة العدلية' };

/** Tâche 3.1 : exemples écrits à la main, remplacés par les vraies données en 3.2. */
export const AFFAIRES_EXEMPLE: AffaireExemple[] = [
  {
    reference: 'PV-2026-044',
    description: { fr: 'Agression – Avenue Habib Bourguiba', ar: 'اعتداء – شارع الحبيب بورقيبة' },
    categorie: 'VIOLENCE',
    statut: 'OUVERTE',
    echeance: '2026-12-05',
    enRetard: false,
    departement: POLICE_JUDICIAIRE,
  },
  {
    reference: 'PV-2026-041',
    description: { fr: 'Vol à main armée – Rue de Marseille', ar: 'سطو مسلح – نهج مرسيليا' },
    categorie: 'VOL',
    statut: 'EN_ENQUETE',
    echeance: '2026-11-28',
    enRetard: true,
    departement: POLICE_JUDICIAIRE,
  },
  {
    reference: 'PV-2026-027',
    description: { fr: 'Accident de la circulation', ar: 'حادث مرور' },
    categorie: 'ACCIDENT',
    statut: 'CLOTUREE',
    echeance: '2026-11-08',
    enRetard: false,
    departement: POLICE_JUDICIAIRE,
  },
];
