package com.copdesk.affaires.dto;

import com.copdesk.affaires.StatutAffaire;
import java.time.LocalDate;
import java.util.List;

/** Ce que l'API renvoie pour la page de détail d'une affaire. */
public record AffaireDetail(
        Long id,
        String reference,
        String description,
        LocalDate dateCreation,
        StatutAffaire statut,
        String departement,
        String createur,
        List<OfficierResume> officiers,
        List<Implique> personnes,
        boolean peutAffecter,
        boolean peutTraiter,
        boolean peutArchiver) {

    /** Une implication : la personne, son rôle, la date et la remarque. */
    public record Implique(Long id, String nom, String role, LocalDate date, String remarque) {
    }
}
