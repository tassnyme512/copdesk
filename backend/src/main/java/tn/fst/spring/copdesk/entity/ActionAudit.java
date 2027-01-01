package tn.fst.spring.copdesk.entity;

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
    public static final String COMPTE_BLOQUE = "COMPTE_BLOQUE";

    // Modules métier
    public static final String COMMISSARIAT_MODIFIE = "COMMISSARIAT_MODIFIE";
    public static final String EMPLOYE_CREE = "EMPLOYE_CREE";
    public static final String EMPLOYE_MODIFIE = "EMPLOYE_MODIFIE";
    public static final String EMPLOYE_SUPPRIME = "EMPLOYE_SUPPRIME";
    public static final String PERSONNE_CREEE = "PERSONNE_CREEE";
    public static final String PERSONNE_MODIFIEE = "PERSONNE_MODIFIEE";
    public static final String PERSONNE_LIEE = "PERSONNE_LIEE";
    public static final String AFFAIRE_CREEE = "AFFAIRE_CREEE";
    public static final String AFFAIRE_AFFECTEE = "AFFAIRE_AFFECTEE";
    public static final String AFFAIRE_CLOTUREE = "AFFAIRE_CLOTUREE";
    public static final String AFFAIRE_ARCHIVEE = "AFFAIRE_ARCHIVEE";
    public static final String AFFAIRE_TRANSFEREE = "AFFAIRE_TRANSFEREE";
    public static final String PROCEDURE_AJOUTEE = "PROCEDURE_AJOUTEE";
    public static final String DEMANDE_ENVOYEE = "DEMANDE_ENVOYEE";
    public static final String DEMANDE_ACCEPTEE = "DEMANDE_ACCEPTEE";
    public static final String DEMANDE_REFUSEE = "DEMANDE_REFUSEE";
    public static final String DEPARTEMENTS_CHOISIS = "DEPARTEMENTS_CHOISIS";

    private ActionAudit() {
    }
}
