package com.copdesk.affaires.dto;

import com.copdesk.affaires.Affaire;
import com.copdesk.affaires.StatutAffaire;
import com.copdesk.departements.Departement;
import java.time.LocalDate;
import java.util.List;

/** Ce que l'API renvoie pour une ligne de la liste des affaires. */
public record AffaireResume(
        Long id,
        String reference,
        String description,
        LocalDate dateCreation,
        StatutAffaire statut,
        String departement,
        List<String> officiers) {

    public static AffaireResume depuis(Affaire affaire) {
        Departement departement = affaire.getDepartement();
        return new AffaireResume(
                affaire.getId(),
                affaire.getReference(),
                affaire.getDescription(),
                affaire.getDateCreation(),
                affaire.getStatut(),
                departement == null ? null : departement.getNom(),
                affaire.getOfficiers().stream().map(o -> o.getPrenom() + " " + o.getNom()).toList());
    }
}
