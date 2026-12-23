// Données fictives des écrans administrateur (tableau de bord et recherche avancée).
// À remplacer par l'API : lot 3 pour les affaires, lot 4 pour les statistiques.

export type StatutDossier = 'NOUVELLE' | 'EN_COURS' | 'EN_ATTENTE' | 'CLOTUREE' | 'ARCHIVEE';
export type Priorite = 'NORMALE' | 'ELEVEE';

export const STATUTS_DOSSIER: StatutDossier[] = ['NOUVELLE', 'EN_COURS', 'EN_ATTENTE', 'CLOTUREE', 'ARCHIVEE'];
export const PRIORITES: Priorite[] = ['NORMALE', 'ELEVEE'];
export const TYPES_AFFAIRE = ['Vol', 'Escroquerie', 'Agression'];

export const INDICATEURS = {
  dossiers: 1284,
  dossiersEvolution: 12.5,
  enquetes: 86,
  enquetesSemaine: 15,
  agents: 42,
  agentsEnregistres: 56,
  gardesAVue: 12,
  gardesAlertes: 2,
};

// Dossiers enregistrés par jour, du plus ancien au plus récent (7 jours)
export const ACTIVITE_7_JOURS = [112, 118, 126, 121, 134, 130, 141];

export const REPARTITION = { clotures: 1056, enCours: 86, enAttente: 142 };

export const PAR_DEPARTEMENT = [
  { nom: 'Police judiciaire', volume: 512 },
  { nom: 'Sécurité publique', volume: 386 },
  { nom: 'Police scientifique', volume: 232 },
  { nom: 'Renseignement', volume: 154 },
];

export const ACTIVITE_RECENTE: {
  reference: string;
  action: string;
  auteur: string;
  statut: StatutDossier;
  heure: string;
}[] = [
  { reference: 'DOS-2026-0842', action: 'Pièce jointe ajoutée', auteur: 'Cap. Nadia Mansouri', statut: 'EN_COURS', heure: '10:42' },
  { reference: 'DOS-2026-0839', action: 'Affaire attribuée', auteur: 'Cmdt. Karim Haddad', statut: 'EN_ATTENTE', heure: '10:28' },
  { reference: 'DOS-2026-0774', action: 'Procès-verbal validé', auteur: 'Lt. Samir Rahmani', statut: 'CLOTUREE', heure: '09:54' },
  { reference: 'DOS-2026-0836', action: 'Nouvelle affaire créée', auteur: 'Adj. Leïla Bensaïd', statut: 'EN_COURS', heure: '09:31' },
];

export const VIGILANCE = [
  { reference: 'GAV-2026-0641', heure: '11:31', reste: '00 h 48' },
  { reference: 'GAV-2026-0639', heure: '12:15', reste: '01 h 32' },
];

export const DEPARTEMENTS = PAR_DEPARTEMENT.map((d) => d.nom);
export const AGENTS = ['N. Mansouri', 'K. Haddad', 'Y. Ferreira', 'S. Rahmani', 'L. Bensaïd'];

export interface AffaireRecherche {
  reference: string;
  intitule: string;
  type: string;
  departement: string;
  responsable: string;
  date: string; // AAAA-MM-JJ, pour que les filtres de période fonctionnent
  statut: StatutDossier;
  priorite: Priorite;
}

export const AFFAIRES_RECHERCHE: AffaireRecherche[] = [
  { reference: 'DOS-2026-0842', intitule: 'Vol de véhicule', type: 'Vol', departement: 'Police judiciaire', responsable: 'N. Mansouri', date: '2026-11-23', statut: 'EN_COURS', priorite: 'NORMALE' },
  { reference: 'DOS-2026-0839', intitule: 'Vol avec effraction', type: 'Vol', departement: 'Police judiciaire', responsable: 'K. Haddad', date: '2026-11-23', statut: 'EN_ATTENTE', priorite: 'ELEVEE' },
  { reference: 'DOS-2026-0814', intitule: 'Vol de matériel professionnel', type: 'Vol', departement: 'Sécurité publique', responsable: 'Y. Ferreira', date: '2026-11-21', statut: 'EN_COURS', priorite: 'NORMALE' },
  { reference: 'DOS-2026-0774', intitule: "Vol à l'arraché", type: 'Vol', departement: 'Police judiciaire', responsable: 'S. Rahmani', date: '2026-11-18', statut: 'CLOTUREE', priorite: 'NORMALE' },
  { reference: 'DOS-2026-0766', intitule: 'Vol dans un commerce', type: 'Vol', departement: 'Sécurité publique', responsable: 'Y. Ferreira', date: '2026-11-17', statut: 'CLOTUREE', priorite: 'NORMALE' },
  { reference: 'DOS-2026-0751', intitule: 'Vol de téléphone', type: 'Vol', departement: 'Sécurité publique', responsable: 'L. Bensaïd', date: '2026-11-16', statut: 'CLOTUREE', priorite: 'NORMALE' },
];