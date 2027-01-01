package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.Choix;
import tn.fst.spring.copdesk.service.ICommissariatService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Les commissariats : la liste (administrateur) et la fiche du sien (« moi »). */
@RestController
@RequestMapping("/api/commissariats")
public class CommissariatController {

    private final ICommissariatService service;

    public CommissariatController(ICommissariatService service) {
        this.service = service;
    }

    /** GET /api/commissariats : tous les commissariats, pour créer un département au bon endroit. */
    @GetMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public List<ICommissariatService.Choix> tous() {
        return service.tous();
    }

    /** GET /api/commissariats/moi : la fiche du commissariat de la personne connectée. */
    @GetMapping("/moi")
    public ICommissariatService.Fiche lire(Authentication connexion) {
        return service.lire(connexion.getName());
    }

    @PutMapping("/moi")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    public ICommissariatService.Fiche modifier(
            @Valid @RequestBody ICommissariatService.Fiche demande, Authentication connexion) {
        return service.modifier(connexion.getName(), demande);
    }
}
