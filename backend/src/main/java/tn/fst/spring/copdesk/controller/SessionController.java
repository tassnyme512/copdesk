package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.UtilisateurConnecte;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tâche 1.4 : savoir qui est connecté, et se déconnecter.
 *
 * <p>Sans connexion, Spring Security répond 401 avant même d'arriver ici.
 */
@RestController
@RequestMapping("/api/auth")
public class SessionController {

    private final IAuthService service;
    private final IAuditService audit;

    public SessionController(IAuthService service, IAuditService audit) {
        this.service = service;
        this.audit = audit;
    }

    /** GET /api/auth/moi : le nom et le rôle de la personne connectée. */
    @GetMapping("/moi")
    public ResponseEntity<UtilisateurConnecte> moi(Authentication connexion) {
        return service.utilisateur(connexion.getName())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    /**
     * POST /api/auth/deconnexion : note la déconnexion dans le journal.
     * Le serveur ne garde pas de session : c'est le frontend qui oublie le jeton.
     */
    @PostMapping("/deconnexion")
    public ResponseEntity<Void> deconnexion() {
        audit.enregistrer(ActionAudit.DECONNEXION, "Déconnexion");
        return ResponseEntity.noContent().build();
    }
}
