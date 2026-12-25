package com.copdesk.affaires.dto;

import com.copdesk.affaires.Procedure;
import com.copdesk.affaires.TypeProcedure;
import com.copdesk.personnes.Personne;
import java.time.LocalDateTime;

/** Ce que l'API renvoie pour une procédure. */
public record ProcedureResume(
        Long id,
        TypeProcedure type,
        String description,
        LocalDateTime dateProcedure,
        String officier,
        String personne) {

    public static ProcedureResume depuis(Procedure procedure) {
        Personne personne = procedure.getPersonne();
        return new ProcedureResume(
                procedure.getId(),
                procedure.getType(),
                procedure.getDescription(),
                procedure.getDateProcedure(),
                procedure.getOfficier().getPrenom() + " " + procedure.getOfficier().getNom(),
                personne == null ? null : personne.getPrenom() + " " + personne.getNom());
    }
}
