package com.copdesk.affaires.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record AffaireDetail(
        AffaireResume affaire,
        List<Membre> officiers,
        List<Membre> equipe,
        List<Acte> procedures,
        List<Implique> personnes,
        boolean peutAffecter,
        boolean peutTraiter,
        boolean peutArchiver) {

    public record Membre(Long id, String nom, String role) {
    }

    public record Acte(Long id, String type, String description, LocalDateTime date, String officier, String personne) {
    }

    /** Une implication : la personne, son rôle, la date et la remarque. */
    public record Implique(Long id, String nom, String role, LocalDate date, String remarque) {
    }
}
