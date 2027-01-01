package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.RoleCompte;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Tâche 1.9 : ce que le formulaire « Nouveau compte » envoie. */
public record NouveauCompte(
        @NotNull Long employeId,
        @NotBlank @Size(max = 50) String login,
        @NotBlank @Size(min = 8, max = 72) String motDePasse,
        @NotNull RoleCompte role,
        @NotNull @Pattern(regexp = "fr|ar") String langue) {
}
