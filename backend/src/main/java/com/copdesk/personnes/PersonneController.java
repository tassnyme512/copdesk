package com.copdesk.personnes;

import org.springframework.security.access.prepost.PreAuthorize;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import java.time.LocalDate;

import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/personnes")
@PreAuthorize("hasAnyRole('OFFICIER', 'CHEF_DEPARTEMENT')")
public class PersonneController {

    private final PersonneService service;

    private final AuditService audit;

    public PersonneController(PersonneService service, AuditService audit) {
        this.audit = audit;
        this.service = service;
    }

    /** GET /api/personnes et GET /api/personnes?recherche=karim : lecture ouverte à tous les rôles (recherche). */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<Personne> lister(@RequestParam(required = false) String recherche) {
        return service.rechercher(recherche);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Personne> trouver(@PathVariable Long id) {
        Optional<Personne> personne = service.trouver(id);
        if (personne.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(personne.get());
    }

    @PostMapping
    public ResponseEntity<?> creer(@RequestBody PersonneRequest requete) {
        String erreur = valider(requete);
        if (erreur != null) {
            return ResponseEntity.badRequest().body(erreur);
        }
        if (service.cinDejaUtilise(requete.cin(), null)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Ce CIN existe déjà");
        }
        Personne personne = service.creer(
                requete.nom(), requete.prenom(), requete.cin(), requete.telephone(), requete.adresse());
        personne = service.completer(personne, requete);
        audit.enregistrer(ActionAudit.PERSONNE_CREEE, "Personne " + personne.getId() + " enregistrée");
        return ResponseEntity.status(HttpStatus.CREATED).body(personne);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> modifier(@PathVariable Long id, @RequestBody PersonneRequest requete) {
        String erreur = valider(requete);
        if (erreur != null) {
            return ResponseEntity.badRequest().body(erreur);
        }
        if (service.cinDejaUtilise(requete.cin(), id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Ce CIN appartient déjà à une autre personne");
        }
        Optional<Personne> personne = service.modifier(
                id, requete.nom(), requete.prenom(), requete.cin(), requete.telephone(), requete.adresse());
        if (personne.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        audit.enregistrer(ActionAudit.PERSONNE_MODIFIEE, "Personne " + id + " modifiée");
        return ResponseEntity.ok(service.completer(personne.get(), requete));
    }

    private String valider(PersonneRequest requete) {
        if (requete.nom() == null || requete.nom().isBlank()) {
            return "Le nom est obligatoire";
        }
        if (requete.prenom() == null || requete.prenom().isBlank()) {
            return "Le prénom est obligatoire";
        }
        return null;
    }

    public record PersonneRequest(String nom, String prenom, String cin, String telephone, String adresse,
                                  String type, LocalDate dateNaissance, String nationalite,
                                  String email, String observations, Boolean actif) {
    }
}