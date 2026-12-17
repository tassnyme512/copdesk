/** Mêmes valeurs que les énumérations du backend. */
export const ROLES = ['ADMINISTRATEUR', 'CHEF_COMMISSARIAT', 'CHEF_DEPARTEMENT', 'OFFICIER'] as const;
export type RoleCompte = (typeof ROLES)[number];

export const STATUTS_AFFAIRE = ['OUVERTE', 'EN_ENQUETE', 'CLOTUREE', 'ARCHIVEE'] as const;
export type StatutAffaire = (typeof STATUTS_AFFAIRE)[number];

export const TYPES_PROCEDURE = ['PLAINTE', 'ARRESTATION', 'ENQUETE'] as const;
export type TypeProcedure = (typeof TYPES_PROCEDURE)[number];

export const TYPES_PERSONNE = ['SUSPECT', 'CRIMINEL', 'TEMOIN', 'PLAIGNANT', 'VICTIME', 'AVOCAT'] as const;
export type TypePersonne = (typeof TYPES_PERSONNE)[number];

export const STATUTS_DEMANDE = ['EN_ATTENTE', 'ACCEPTEE', 'REFUSEE'] as const;
export type StatutDemande = (typeof STATUTS_DEMANDE)[number];
