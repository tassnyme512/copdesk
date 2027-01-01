package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.CompteResume;
import tn.fst.spring.copdesk.dto.EmployeSansCompte;
import tn.fst.spring.copdesk.dto.ModificationCompte;
import tn.fst.spring.copdesk.dto.NouveauCompte;
import tn.fst.spring.copdesk.service.ICompteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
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

    private final ICompteService service;

    public CompteController(ICompteService service) {
        this.service = service;
    }

    /** GET /api/comptes : tous les comptes, triés par login, sans mot de passe. */
    @GetMapping
    public List<CompteResume> lister() {
        return service.lister();
    }

    /** GET /api/comptes/employes-sans-compte : les employés proposés dans « Nouveau compte » (tâche 1.9). */
    @GetMapping("/employes-sans-compte")
    public List<EmployeSansCompte> employesSansCompte() {
        return service.employesSansCompte();
    }

    /** POST /api/comptes : crée un compte (tâche 1.9). Réponse 201 avec le compte créé. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CompteResume creer(@Valid @RequestBody NouveauCompte demande) {
        return service.creer(demande);
    }

    /** GET /api/comptes/{id} : un compte, pour l'écran « Modifier le compte » (tâche 1.10). */
    @GetMapping("/{id}")
    public CompteResume lire(@PathVariable Long id) {
        return service.lire(id);
    }

    /** PUT /api/comptes/{id} : change le rôle, la langue et le statut (tâche 1.10). */
    @PutMapping("/{id}")
    public CompteResume modifier(
            @PathVariable Long id, @Valid @RequestBody ModificationCompte demande, Authentication connexion) {
        return service.modifier(id, demande, connexion.getName());
    }
}
