package tn.fst.spring.copdesk.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Ce que la page envoie pour changer le mot de passe. Au moins 8 caractères. */
public record ChangementMotDePasse(
        @NotBlank String actuel,
        @NotBlank @Size(min = 8, max = 72) String nouveau) {
}
