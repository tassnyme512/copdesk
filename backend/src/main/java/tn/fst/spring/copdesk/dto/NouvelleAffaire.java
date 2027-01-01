package tn.fst.spring.copdesk.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Ce que le chef envoie pour créer une affaire. Le reste est rempli par le serveur. */
public record NouvelleAffaire(
        @NotBlank @Size(max = 2000) String description) {
}
