package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.entity.Procedure;
import tn.fst.spring.copdesk.entity.TypeProcedure;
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
