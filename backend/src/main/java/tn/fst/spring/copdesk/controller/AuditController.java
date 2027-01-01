package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.service.IAuditService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tâche 1.13 : GET /api/audits, réservé à l'administrateur.
 * Les actions les plus récentes en premier, par pages de 200 lignes au plus.
 */
@RestController
@RequestMapping("/api/audits")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public class AuditController {

    private final IAuditService service;

    public AuditController(IAuditService service) {
        this.service = service;
    }

    /** Une page du journal : GET /api/audits?page=0&taille=100. */
    @GetMapping
    public IAuditService.PageAudit lister(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int taille) {
        return service.journal(page, taille);
    }
}
