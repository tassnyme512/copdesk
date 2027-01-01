package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.AffaireDetail;
import tn.fst.spring.copdesk.dto.AffaireResume;
import tn.fst.spring.copdesk.dto.NouvelleAffaire;
import tn.fst.spring.copdesk.dto.PageAffaires;
import tn.fst.spring.copdesk.entity.StatutAffaire;
import tn.fst.spring.copdesk.service.IAffaireService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api/affaires")
public class AffaireController {

    private final IAffaireService service;

    public AffaireController(IAffaireService service) {
        this.service = service;
    }

    @GetMapping
    public List<AffaireResume> lister(Authentication connexion) {
        return service.lister(connexion.getName());
    }

    @GetMapping("/{id}")
    public AffaireDetail consulter(@PathVariable Long id, Authentication connexion) {
        return service.consulter(id, connexion.getName());
    }

    /** Une page de la liste, filtrée par la base : /api/affaires/page?page=1&taille=7&statut=OUVERTE&recherche=vol */
    @GetMapping("/page")
    public PageAffaires page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "7") int taille,
            @RequestParam(required = false) String recherche,
            @RequestParam(required = false) StatutAffaire statut,
            @RequestParam(required = false) String departement,
            Authentication connexion) {
        return service.page(connexion.getName(), page, taille, recherche, statut, departement);
    }

    /** Le chef de département suit l'avancement des affaires de chaque officier. */
    @GetMapping("/suivi")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public List<IAffaireService.Suivi> suivi(Authentication connexion) {
        return service.suivi(connexion.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public AffaireDetail creer(@Valid @RequestBody NouvelleAffaire demande, Authentication connexion) {
        return service.creer(demande, connexion.getName());
    }

    @PutMapping("/{id}/officiers/{officierId}")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public AffaireDetail affecter(@PathVariable Long id, @PathVariable Long officierId, Authentication connexion) {
        return service.affecter(id, officierId, connexion.getName());
    }

    @DeleteMapping("/{id}/officiers/{officierId}")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public AffaireDetail retirer(@PathVariable Long id, @PathVariable Long officierId, Authentication connexion) {
        return service.retirer(id, officierId, connexion.getName());
    }

    @PostMapping("/{id}/cloture")
    @PreAuthorize("hasRole('OFFICIER')")
    public AffaireDetail cloturer(@PathVariable Long id, Authentication connexion) {
        return service.cloturer(id, connexion.getName());
    }

    @PostMapping("/{id}/archivage")
    @PreAuthorize("hasAnyRole('OFFICIER', 'CHEF_DEPARTEMENT')")
    public AffaireDetail archiver(@PathVariable Long id, Authentication connexion) {
        return service.archiver(id, connexion.getName());
    }
}
