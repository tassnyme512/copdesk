package com.copdesk.audit;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tâche 1.13 : GET /api/audit, réservé à l'administrateur.
 * Les actions les plus récentes en premier, par pages de 200 lignes au plus.
 */
@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public class AuditController {

    private static final int TAILLE_MAX = 200;

    private final AuditLogRepository journal;

    public AuditController(AuditLogRepository journal) {
        this.journal = journal;
    }

    /** Une page du journal : ?page=0&taille=100. */
    @GetMapping
    @Transactional(readOnly = true)
    public PageAudit lister(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int taille) {
        int tailleSure = Math.min(Math.max(taille, 1), TAILLE_MAX);
        Page<AuditLog> resultat = journal.findAllByOrderByDateActionDescIdDesc(
                PageRequest.of(Math.max(page, 0), tailleSure));
        return new PageAudit(
                resultat.getContent().stream().map(AuditLigne::depuis).toList(),
                resultat.getTotalElements());
    }

    /** Les lignes de la page demandée, et le nombre total de lignes du journal. */
    public record PageAudit(List<AuditLigne> lignes, long total) {
    }
}
