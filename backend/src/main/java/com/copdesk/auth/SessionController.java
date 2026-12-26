package com.copdesk.auth;

import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.comptes.CompteRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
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

    private final CompteRepository comptes;
    private final AuditService audit;

    public SessionController(CompteRepository comptes, AuditService audit) {
        this.comptes = comptes;
        this.audit = audit;
    }

    /** GET /api/auth/moi : le nom et le rôle de la personne connectée. */
    @GetMapping("/moi")
    public ResponseEntity<UtilisateurConnecte> moi(Authentication connexion) {
        return comptes.findByLogin(connexion.getName())
                .map(UtilisateurConnecte::depuis)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    /** POST /api/auth/deconnexion : ferme la session. */
    @PostMapping("/deconnexion")
    public ResponseEntity<Void> deconnexion(
            HttpServletRequest requete, HttpServletResponse reponse, Authentication connexion) {
        audit.enregistrer(ActionAudit.DECONNEXION, "Déconnexion");
        new SecurityContextLogoutHandler().logout(requete, reponse, connexion);
        return ResponseEntity.noContent().build();
    }
}
