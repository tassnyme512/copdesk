package com.copdesk.affaires.dto;

import com.copdesk.affaires.TypeProcedure;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Ce que l'officier envoie. La date et l'auteur sont remplis par le serveur ; la personne est facultative. */
public record NouvelleProcedure(
        @NotNull TypeProcedure type,
        @NotBlank @Size(max = 4000) String description,
        Long personneId) {
}
