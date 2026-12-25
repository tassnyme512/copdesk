package com.copdesk.affaires.dto;

import com.copdesk.affaires.Procedure;
import com.copdesk.affaires.TypeProcedure;
import java.time.LocalDateTime;

/** Ce que l'API renvoie pour une procédure. */
public record ProcedureResume(
        Long id,
        TypeProcedure type,
        String description,
        LocalDateTime dateProcedure,
        String officier) {

    public static ProcedureResume depuis(Procedure procedure) {
        return new ProcedureResume(
                procedure.getId(),
                procedure.getType(),
                procedure.getDescription(),
                procedure.getDateProcedure(),
                procedure.getOfficier().getPrenom() + " " + procedure.getOfficier().getNom());
    }
}
