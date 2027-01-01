package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.service.IImplicationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ImplicationController {

    private final IImplicationService service;

    public ImplicationController(IImplicationService service) {
        this.service = service;
    }

    /** POST /api/affaires/{affaireId}/personnes : lier une personne à une affaire (201, id du lien). */
    @PostMapping("/api/affaires/{affaireId}/personnes")
    @PreAuthorize("hasAnyRole('OFFICIER', 'CHEF_DEPARTEMENT')")
    @ResponseStatus(HttpStatus.CREATED)
    public Long lier(@PathVariable Long affaireId, @RequestBody LienRequest requete, Authentication connexion) {
        return service.lierPour(affaireId, requete.personneId(), requete.role(), requete.remarque(), connexion.getName());
    }

    /** GET /api/personnes/{id}/affaires : affaires liées à une personne, avec son rôle dans chacune. */
    @GetMapping("/api/personnes/{id}/affaires")
    @PreAuthorize("isAuthenticated()")
    public List<IImplicationService.AffaireLiee> affaires(@PathVariable Long id, Authentication connexion) {
        return service.affairesVisibles(id, connexion.getName());
    }

    public record LienRequest(Long personneId, String role, String remarque) {
    }
}
