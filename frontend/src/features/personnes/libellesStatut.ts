import type { StatutAffaire } from '@/shared/constants/enums';

// Statut renvoyé par l'API (STATUTS_AFFAIRE) vers la clé de traduction statutsDossier.
// Les libellés FR et AR sont dans fr.json et ar.json, pas ici.
export const CLE_STATUT_DOSSIER: Record<StatutAffaire, string> = {
  OUVERTE: 'NOUVELLE',
  EN_ENQUETE: 'EN_COURS',
  CLOTUREE: 'CLOTUREE',
  ARCHIVEE: 'ARCHIVEE',
};