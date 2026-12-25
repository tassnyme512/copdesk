package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.affaires.dto.NouvelleAffaire;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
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

    public AffaireController(AffaireService service) {
        this.service = service;
    }

    @GetMapping
    public List<AffaireResume> lister() {
        return service.lister();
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
