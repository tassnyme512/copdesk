package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.AuditLog;
import tn.fst.spring.copdesk.entity.Employe;
import java.time.LocalDateTime;

/** Une ligne de l'écran « Journal d'audit » (tâche 1.13). */
public record AuditLigne(
        Long id,
        LocalDateTime dateAction,
        String action,
        String details,
        String ip,
        String auteur,
        String matricule) {

    public static AuditLigne depuis(AuditLog ligne) {
        Employe e = ligne.getEmploye();
        return new AuditLigne(
                ligne.getId(),
                ligne.getDateAction(),
                ligne.getAction(),
                ligne.getDetails(),
                ligne.getIp(),
                e == null ? null : e.getPrenom() + " " + e.getNom(),
                e == null ? null : e.getMatricule());
    }
}
