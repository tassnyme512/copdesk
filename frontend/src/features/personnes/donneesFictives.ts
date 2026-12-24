// Données fictives pour l'écran F4 (maquette).
// À remplacer par les données de l'API quand elle sera prête.

export type TypeIdentite = 'physique' | 'morale';

export interface PersonneLigne {
  id: number;
  nom: string;
  type:TypeIdentite ;
  role: string;
  telephone: string;
  email: string;
  affaires: string;
  actif: boolean;
}

export const ROLES = ['مشتبه به', 'متضرر', 'شاهد', 'محامٍ', 'شاكٍ', 'متهم'];

export const PERSONNES_FICTIVES: PersonneLigne[] = [
  { id: 1, nom: 'كريم الجلاصي', type: 'physique', role: 'مشتبه به', telephone: '+216 20 145 678', email: 'karim.jlassi@example.com', affaires: '3 قضايا', actif: true },
  { id: 2, nom: 'سلمى بن عمار', type: 'physique', role: 'متضرر', telephone: '+216 55 234 891', email: 'salma.ba@example.com', affaires: 'قضية واحدة', actif: true },
  { id: 3, nom: 'هشام بوزيد', type: 'physique', role: 'شاهد', telephone: '+216 98 456 123', email: 'hichem.b@example.com', affaires: 'قضيتان', actif: true },
  { id: 4, nom: 'الأستاذة نادية الشريف', type: 'physique', role: 'محامٍ', telephone: '+216 22 678 345', email: 'nadia.cherif@example.com', affaires: '4 قضايا', actif: true },
  { id: 5, nom: 'أطلس للخدمات ش.ذ.م.م', type: 'morale', role: 'شاكٍ', telephone: '+216 71 830 420', email: 'contact@atlas.example.com', affaires: 'قضيتان', actif: true },
  { id: 6, nom: 'ليلى المنصوري', type: 'physique', role: 'متهم', telephone: '+216 54 789 012', email: 'leila.m@example.com', affaires: 'قضية واحدة', actif: false },
  { id: 7, nom: 'قرطاج للنقل', type: 'morale', role: 'شاكٍ', telephone: '+216 71 462 800', email: 'contact@carthage.example.com', affaires: 'قضية واحدة', actif: false },
];


// Affaires fictives pour le select « Affaire » (en attendant l'API du lot 3).
export const AFFAIRES_FICTIVES = [
  { id: 1, reference: 'PV-2026-041' },
  { id: 2, reference: 'PV-2026-044' },
  { id: 3, reference: 'PV-2026-038' },
];