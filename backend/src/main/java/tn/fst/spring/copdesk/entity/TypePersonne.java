package tn.fst.spring.copdesk.entity;

/** Le rôle d'une personne dans une affaire (liste fermée : un enum, règle E10 du cours). */
public enum TypePersonne {
    SUSPECT,
    CRIMINEL,
    TEMOIN,
    PLAIGNANT,
    VICTIME,
    AVOCAT
}
