package com.copdesk.comptes;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Les comptes, réservés à l'administrateur.
 *
 * <p>Tâche 1.7 : {@code @PreAuthorize} sur la classe protège toutes ses routes.
 * Un officier connecté qui appelle GET /api/comptes reçoit l'erreur 403.
 * La méthode est expliquée dans docs/ARCHITECTURE.md, section « Protéger une route ».
 */
@RestController
@RequestMapping("/api/comptes")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public class CompteController {

    private final CompteRepository comptes;

    public CompteController(CompteRepository comptes) {
        this.comptes = comptes;
    }

    /** GET /api/comptes : tous les comptes, triés par login, sans mot de passe. */
    @GetMapping
    public List<CompteResume> lister() {
        return comptes.findAll(Sort.by("login")).stream()
                .map(CompteResume::depuis)
                .toList();
    }
}
