
package tn.fst.spring.copdesk.dto;

import java.time.LocalDate;

public record EmployeRequest(
    String matricule,
    String nom,
    String prenom,
    String email,
    String telephone,
    String grade,
    LocalDate dateEmbauche,
    Long departementId,
    String type,
    String specialite,
    String niveauAcces
) {}
