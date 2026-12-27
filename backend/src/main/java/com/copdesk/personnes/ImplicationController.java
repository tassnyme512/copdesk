package com.copdesk.personnes;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import com.copdesk.affaires.AffaireService;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ImplicationController {

    private final ImplicationService service;
    private final AffaireService affaires;
    private final AuditService audit;

    public ImplicationController(ImplicationService service, AffaireService affaires, AuditService audit) {
        this.affaires = affaires;
        this.audit = audit;
        this.service = service;
    }


    @PostMapping("/api/affaires/{affaireId}/personnes")
    @PreAuthorize("hasAnyRole('OFFICIER', 'CHEF_DEPARTEMENT')")
    public ResponseEntity<?> lier(@PathVariable Long affaireId, @RequestBody LienRequest requete, Authentication connexion) {
        affaires.exigerDroitDeLier(affaireId, connexion.getName());
        try {
            Implication lien = service.lier(affaireId, requete.personneId(), requete.role(), requete.remarque());
            audit.enregistrer(ActionAudit.PERSONNE_LIEE, "Personne " + requete.personneId() + " liée à l'affaire " + affaireId);
            return ResponseEntity.status(HttpStatus.CREATED).body(lien.getId());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /** GET /api/personnes/{id}/affaires : affaires liées à une personne, avec son rôle dans chacune. */
    @GetMapping("/api/personnes/{id}/affaires")
    @PreAuthorize("hasAnyRole('OFFICIER', 'CHEF_DEPARTEMENT')")
    public List<ImplicationService.AffaireLiee> affaires(@PathVariable Long id, Authentication connexion) {
        var visibles = affaires.lister(connexion.getName()).stream().map(a -> a.reference()).toList();
        return service.affairesDe(id).stream().filter(a -> visibles.contains(a.reference())).toList();
    }

    public record LienRequest(Long personneId, String role, String remarque) {
    }
}
