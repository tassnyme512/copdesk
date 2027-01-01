package com.copdesk.auth;

import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.comptes.CompteRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tâche 1.3 : POST /api/auth/connexion.
 *
 * <p>Bon login et bon mot de passe : la session est ouverte (cookie JSESSIONID) et la
 * réponse contient le nom et le rôle. Sinon : erreur 401.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authentification;
    private final CompteRepository comptes;
    private final AuditService audit;
    private final TentativesService tentatives;
    private final SecurityContextRepository sessions = new HttpSessionSecurityContextRepository();

    public AuthController(AuthenticationManager authentification, CompteRepository comptes, AuditService audit,
            TentativesService tentatives) {
        this.authentification = authentification;
        this.comptes = comptes;
        this.audit = audit;
        this.tentatives = tentatives;
    }

    /**
     * GET /api/auth/csrf : demander ce jeton dépose le cookie XSRF-TOKEN dans le navigateur.
     * Le frontend l'appelle avant un POST quand le cookie manque (après la connexion ou
     * la déconnexion, Spring Security l'efface et en donne un nouveau).
     */
    @GetMapping("/csrf")
    public ResponseEntity<Void> csrf(CsrfToken jeton) {
        jeton.getToken();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/connexion")
    public ResponseEntity<UtilisateurConnecte> connexion(
            @Valid @RequestBody ConnexionRequest demande,
            HttpServletRequest requete,
            HttpServletResponse reponse) {
        Authentication resultat;
        try {
            resultat = authentification.authenticate(
                    new UsernamePasswordAuthenticationToken(demande.login(), demande.motDePasse()));
        } catch (AuthenticationException e) {
            if (e instanceof BadCredentialsException) {
                tentatives.echec(demande.login()); // au 3e échec d'affilée, le compte est bloqué
            }
            // Mauvais mot de passe, login inconnu ou compte désactivé : même réponse,
            // pour ne pas dire à un intrus quels logins existent.
            audit.enregistrer(ActionAudit.CONNEXION_REFUSEE, "Tentative avec le login « " + abrege(demande.login()) + " »");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Nouveau numéro de session après la connexion (protège contre le vol de session),
        // puis on garde la connexion dans la session pour les requêtes suivantes.
        if (requete.getSession(false) != null) {
            requete.changeSessionId();
        }
        SecurityContext contexte = SecurityContextHolder.createEmptyContext();
        contexte.setAuthentication(resultat);
        SecurityContextHolder.setContext(contexte);
        sessions.saveContext(contexte, requete, reponse);
        tentatives.succes(resultat.getName());
        audit.enregistrer(ActionAudit.CONNEXION, "Connexion réussie");

        return comptes.findByLogin(resultat.getName())
                .map(UtilisateurConnecte::depuis)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    /** Un login tapé par un inconnu peut être très long : on n'en garde que 50 caractères. */
    private static String abrege(String texte) {
        return texte.length() <= 50 ? texte : texte.substring(0, 50) + "…";
    }
}
