package com.copdesk.cooperation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Tâche 5.8 : le formulaire « Nouvelle demande ». */
public record NouvelleDemandeRequest(
        @NotNull Long commissariatDestinataireId,
        @NotNull Long affaireId,
        @NotBlank @Size(max = 1000) String motif) {
}
