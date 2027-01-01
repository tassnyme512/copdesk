package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.RoleCompte;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** Tâche 1.10 : ce que l'écran « Modifier le compte » envoie. */
public record ModificationCompte(
        @NotNull RoleCompte role,
        @NotNull @Pattern(regexp = "fr|ar") String langue,
        @NotNull Boolean actif) {
}
