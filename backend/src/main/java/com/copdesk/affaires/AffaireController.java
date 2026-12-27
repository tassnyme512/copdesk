package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.personnes.ImplicationRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/affaires")
public class AffaireController {

    private final AffaireService service;
    private final ImplicationRepository implications;

    public AffaireController(AffaireService service, ImplicationRepository implications) {
        this.service = service;
        this.implications = implications;
    }

    @GetMapping
    public List<AffaireResume> lister(Authentication connexion) {
        return service.lister(connexion.getName());
    }

    @GetMapping("/{id}")
    public AffaireDetail detail(@PathVariable Long id, Authentication connexion) {
        var personnes = implications.trouverPersonnesDe(id).stream()
                .map(p -> new AffaireDetail.Implique(p.getId(), p.getNom(), p.getRole(), p.getDate(), p.getRemarque()))
                .toList();
        return service.detail(id, connexion.getName(), personnes);
    }

    /** Le chef de département suit l'avancement des affaires de chaque officier. */
    @GetMapping("/suivi")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public List<AffaireService.Suivi> suivi(Authentication connexion) {
        return service.suivi(connexion.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public AffaireResume creer(@Valid @RequestBody Nouvelle demande, Authentication connexion) {
        return service.creer(demande.description(), connexion.getName());
    }

    @PutMapping("/{id}/officiers")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public void affecter(@PathVariable Long id, @Valid @RequestBody Affectation demande, Authentication connexion) {
        service.affecter(id, demande.officierIds(), connexion.getName());
    }

    @PostMapping("/{id}/procedures")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('OFFICIER')")
    public void ajouter(@PathVariable Long id, @Valid @RequestBody NouvelleProcedure demande, Authentication connexion) {
        service.ajouterProcedure(id, demande.type(), demande.description(), demande.personneId(), connexion.getName());
    }

    @PutMapping("/{id}/cloture")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('OFFICIER')")
    public void cloturer(@PathVariable Long id, Authentication connexion) {
        service.cloturer(id, connexion.getName());
    }

    @PutMapping("/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public void archiver(@PathVariable Long id, Authentication connexion) {
        service.archiver(id, connexion.getName());
    }

    public record Nouvelle(@NotBlank @Size(max = 2000) String description) {
    }

    public record Affectation(@NotNull List<Long> officierIds) {
    }

    public record NouvelleProcedure(@NotNull TypeProcedure type, @NotBlank @Size(max = 4000) String description,
            Long personneId) {
    }

    @GetMapping("/{id}")
    public AffaireDetail consulter(@PathVariable Long id) {
        return service.consulter(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public AffaireDetail creer(@Valid @RequestBody NouvelleAffaire demande) {
        return service.creer(demande);
    }

    @PutMapping("/{id}/officiers/{officierId}")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public AffaireDetail affecter(@PathVariable Long id, @PathVariable Long officierId) {
        return service.affecter(id, officierId);
    }

    @PostMapping("/{id}/cloture")
    @PreAuthorize("hasRole('OFFICIER')")
    public AffaireDetail cloturer(@PathVariable Long id) {
        return service.cloturer(id);
    }

    @PostMapping("/{id}/archivage")
    @PreAuthorize("hasRole('OFFICIER')")
    public AffaireDetail archiver(@PathVariable Long id) {
        return service.archiver(id);
    }
}
