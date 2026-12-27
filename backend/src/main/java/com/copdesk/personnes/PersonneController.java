package com.copdesk.personnes;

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
public class PersonneController {

    private final PersonneService service;

    public PersonneController(PersonneService service) {
        this.service = service;
    }

    @GetMapping
    public List<Personne> lister(@RequestParam(required = false) String recherche) {
        return service.rechercher(recherche);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Personne> trouver(@PathVariable Long id) {
        Optional<Personne> personne = service.trouver(id);
        return personne.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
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
        Personne complete = service.completer(personne.getId(), requete.dateNaissance(),
                        requete.nationalite(), requete.email(), requete.observations(), actif(requete))
                .orElse(personne);
        return ResponseEntity.status(HttpStatus.CREATED).body(complete);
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
        Optional<Personne> modifiee = service.modifier(
                id, requete.nom(), requete.prenom(), requete.cin(), requete.telephone(), requete.adresse());
        if (modifiee.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Personne complete = service.completer(id, requete.dateNaissance(), requete.nationalite(),
                        requete.email(), requete.observations(), actif(requete))
                .orElse(modifiee.get());
        return ResponseEntity.ok(complete);
    }

    private static boolean actif(PersonneRequest requete) {
        return requete.actif() == null || requete.actif();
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
                                  LocalDate dateNaissance, String nationalite, String email,
                                  String observations, Boolean actif) {
    }
}