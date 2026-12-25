package com.copdesk.affaires.dto;

import com.copdesk.affaires.Affaire;
import com.copdesk.affaires.StatutAffaire;
import com.copdesk.departements.Departement;
import com.copdesk.employes.Employe;
import java.time.LocalDate;
import java.util.List;

/** Ce que l'API renvoie pour la page de détail d'une affaire. */
public record AffaireDetail(
        Long id,
        String reference,
        String description,
        LocalDate dateCreation,
        StatutAffaire statut,
        Long departementId,
        String departement,
        String createur,
        List<OfficierResume> officiers) {

    public static AffaireDetail depuis(Affaire affaire, Employe createur) {
        Departement departement = affaire.getDepartement();
        return new AffaireDetail(
                affaire.getId(),
                affaire.getReference(),
                affaire.getDescription(),
                affaire.getDateCreation(),
                affaire.getStatut(),
                departement == null ? null : departement.getId(),
                departement == null ? null : departement.getNom(),
                createur.getPrenom() + " " + createur.getNom(),
                affaire.getOfficiers().stream().map(OfficierResume::depuis).toList());
    }
}
