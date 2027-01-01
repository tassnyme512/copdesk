package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.PersonneRequest;
import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.service.IPersonneService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/personnes")
@PreAuthorize("hasAnyRole('OFFICIER', 'CHEF_DEPARTEMENT')")
public class PersonneController {

    private final IPersonneService service;

    public PersonneController(IPersonneService service) {
        this.service = service;
    }

    /** GET /api/personnes et GET /api/personnes?recherche=karim : lecture ouverte à tous les rôles (recherche). */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<Personne> lister(@RequestParam(required = false) String recherche, Authentication connexion) {
        return service.rechercherPour(recherche, connexion.getName());
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public Personne trouver(@PathVariable Long id, Authentication connexion) {
        return service.fichePour(id, connexion.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Personne creer(@RequestBody PersonneRequest requete, Authentication connexion) {
        return service.enregistrer(requete, connexion.getName());
    }

    @PutMapping("/{id}")
    public Personne modifier(@PathVariable Long id, @RequestBody PersonneRequest requete, Authentication connexion) {
        return service.mettreAJour(id, requete, connexion.getName());
    }
}
