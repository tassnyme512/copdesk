package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.StatutAffaire;
import java.time.LocalDate;
import java.util.List;

/**
 * Ce que l'API renvoie pour la page de détail d'une affaire.
 *
 * @param partagee vrai quand la personne la voit grâce à une coopération (F5) : lecture seule
 */
public record AffaireDetail(
        Long id,
        String reference,
        String description,
        LocalDate dateCreation,
        StatutAffaire statut,
        String departement,
        String commissariat,
        String createur,
        List<OfficierResume> officiers,
        List<Implique> personnes,
        boolean peutAffecter,
        boolean peutTraiter,
        boolean peutArchiver,
        boolean partagee) {

    /** Une implication : la personne, son rôle, la date et la remarque. */
    public record Implique(Long id, String nom, String role, LocalDate date, String remarque) {
    }
}
