package tn.fst.spring.copdesk.dto;

import jakarta.validation.constraints.NotBlank;

/** Ce que l'écran de connexion envoie à POST /api/auth/connexion. */
public record ConnexionRequest(@NotBlank String login, @NotBlank String motDePasse) {
}
