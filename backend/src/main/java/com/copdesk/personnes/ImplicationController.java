package com.copdesk.personnes;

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

    public ImplicationController(ImplicationService service) {
        this.service = service;
    }


    @PostMapping("/api/affaires/{affaireId}/personnes")
    public ResponseEntity<?> lier(@PathVariable Long affaireId, @RequestBody LienRequest requete) {
        try {
            Implication lien = service.lier(affaireId, requete.personneId(), requete.role(), requete.remarque());
            return ResponseEntity.status(HttpStatus.CREATED).body(lien.getId());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /** GET /api/personnes/{id}/affaires : affaires liées à une personne, avec son rôle dans chacune. */
    @GetMapping("/api/personnes/{id}/affaires")
    public List<ImplicationService.AffaireLiee> affaires(@PathVariable Long id) {
        return service.affairesDe(id);
    }

    public record LienRequest(Long personneId, String role, String remarque) {
    }
}
