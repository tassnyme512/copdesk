package com.copdesk.audit;

/**
 * Les codes d'action du journal. Chaque lot peut ajouter les siens ici,
 * en MAJUSCULES, au passé : « AFFAIRE_CREEE », « DEMANDE_ACCEPTEE »…
 */
public final class ActionAudit {

    // Lot 1 : connexion et comptes
    public static final String CONNEXION = "CONNEXION";
    public static final String CONNEXION_REFUSEE = "CONNEXION_REFUSEE";
    public static final String DECONNEXION = "DECONNEXION";
    public static final String MOT_DE_PASSE_MODIFIE = "MOT_DE_PASSE_MODIFIE";
    public static final String LANGUE_MODIFIEE = "LANGUE_MODIFIEE";
    public static final String COMPTE_CREE = "COMPTE_CREE";
    public static final String ROLE_MODIFIE = "ROLE_MODIFIE";
    public static final String COMPTE_ACTIVE = "COMPTE_ACTIVE";
    public static final String COMPTE_DESACTIVE = "COMPTE_DESACTIVE";

    // Lot 5 : coopération
    public static final String DEMANDE_ENVOYEE = "DEMANDE_ENVOYEE";
    public static final String DEMANDE_ACCEPTEE = "DEMANDE_ACCEPTEE";
    public static final String DEMANDE_REFUSEE = "DEMANDE_REFUSEE";
    public static final String DEPARTEMENTS_CHOISIS = "DEPARTEMENTS_CHOISIS";

    private ActionAudit() {
    }
}
