import type { StatutDemande } from '@/shared/constants/enums';

export interface DemandeExemple {
  reference: string;
  commissariat: string;
  affaire: string;
  motif: string;
  date: string;
  statut: StatutDemande;
  /** Rempli seulement quand la demande est refusée (tâche 5.9). */
  motifRefus?: string;
}

/** Ce que le formulaire de la tâche 5.8 envoie. */
export interface NouvelleDemande {
  commissariat: string;
  affaire: string;
  motif: string;
}

/** Choix du formulaire 5.8 : remplacés par les commissariats et les affaires de la base en 5.7. */
export const COMMISSARIATS_EXEMPLE = [
  'Commissariat de Sfax',
  'Commissariat de Sousse',
  'Commissariat de Bizerte',
];

export const AFFAIRES_EXEMPLE = ['DOS-2026-0836', 'DOS-2026-0815', 'DOS-2026-0788'];

/** Tâche 5.6 : exemples écrits à la main, remplacés par les vraies données en 5.7. */
export const DEMANDES_RECUES: DemandeExemple[] = [
  {
    reference: 'COOP-2026-0076',
    commissariat: 'Commissariat de Sfax',
    affaire: 'DOS-2026-0842',
    motif: "Recherche d'un suspect signalé dans notre zone",
    date: '2026-11-14',
    statut: 'EN_ATTENTE',
  },
  {
    reference: 'COOP-2026-0071',
    commissariat: 'Commissariat de Sousse',
    affaire: 'DOS-2026-0810',
    motif: "Audition d'un témoin résidant dans notre zone",
    date: '2026-11-02',
    statut: 'ACCEPTEE',
  },
  {
    reference: 'COOP-2026-0066',
    commissariat: 'Commissariat de Bizerte',
    affaire: 'DOS-2026-0791',
    motif: 'Demande de documents sur une procédure en cours',
    date: '2026-10-21',
    statut: 'REFUSEE',
    motifRefus: "Documents couverts par le secret de l'instruction",
  },
];

export const DEMANDES_ENVOYEES: DemandeExemple[] = [
  {
    reference: 'COOP-2026-0079',
    commissariat: 'Commissariat de Sousse',
    affaire: 'DOS-2026-0836',
    motif: "Vérification de l'identité d'un suspect",
    date: '2026-11-18',
    statut: 'EN_ATTENTE',
  },
  {
    reference: 'COOP-2026-0073',
    commissariat: 'Commissariat de Sfax',
    affaire: 'DOS-2026-0815',
    motif: "Perquisition d'un local situé dans leur zone",
    date: '2026-11-05',
    statut: 'ACCEPTEE',
  },
  {
    reference: 'COOP-2026-0064',
    commissariat: 'Commissariat de Bizerte',
    affaire: 'DOS-2026-0788',
    motif: "Transfert d'un détenu",
    date: '2026-10-19',
    statut: 'REFUSEE',
    motifRefus: 'Aucune place disponible pour le moment',
  },
];
