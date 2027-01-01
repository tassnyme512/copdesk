package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.ChangementLangue;
import tn.fst.spring.copdesk.dto.ChangementMotDePasse;
import tn.fst.spring.copdesk.dto.ProfilResume;
import tn.fst.spring.copdesk.service.IProfilService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tâche 1.11 : « Mon profil ». Chaque personne connectée, quel que soit son rôle,
 * ne voit et ne modifie que son propre compte : le login vient de la session.
 */
@RestController
@RequestMapping("/api/profil")
public class ProfilController {

    private final IProfilService service;

    public ProfilController(IProfilService service) {
        this.service = service;
    }

    /** GET /api/profil : ses informations. */
    @GetMapping
    public ProfilResume lire(Authentication connexion) {
        return service.lire(connexion.getName());
    }

    /** PUT /api/profil/mot-de-passe : 204 si c'est fait, 400 si l'ancien mot de passe est faux. */
    @PutMapping("/mot-de-passe")
    public ResponseEntity<Void> changerMotDePasse(
            Authentication connexion, @Valid @RequestBody ChangementMotDePasse demande) {
        service.changerMotDePasse(connexion.getName(), demande);
        return ResponseEntity.noContent().build();
    }

    /** PUT /api/profil/langue : « fr » ou « ar ». */
    @PutMapping("/langue")
    public ResponseEntity<Void> changerLangue(
            Authentication connexion, @Valid @RequestBody ChangementLangue demande) {
        service.changerLangue(connexion.getName(), demande.langue());
        return ResponseEntity.noContent().build();
    }
}
