package com.copdesk.affaires.dto;

/** Une personne impliquée dans une affaire. Spring remplit ces champs avec les colonnes de la requête SQL. */
public interface PersonneAffaire {

    Long getId();

    String getNom();

    String getPrenom();

    String getRole();
}
