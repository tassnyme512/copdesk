package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.TypeProcedure;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Ce que l'officier envoie. La date et l'auteur sont remplis par le serveur ; la personne est facultative. */
public record NouvelleProcedure(
        @NotNull TypeProcedure type,
        @NotBlank @Size(max = 4000) String description,
        Long personneId) {
}
