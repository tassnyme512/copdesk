package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.ConnexionRequest;
import tn.fst.spring.copdesk.dto.ReponseConnexion;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IAuthService;
import tn.fst.spring.copdesk.service.IJwtService;
import tn.fst.spring.copdesk.service.ITentativesService;
import lombok.extern.slf4j.Slf4j;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tâche 1.3 : POST /api/auth/connexion.
 *
 * <p>Bon login et bon mot de passe : la réponse contient un jeton JWT et la personne connectée.
 * Le frontend renvoie ensuite ce jeton dans l'en-tête « Authorization: Bearer &lt;jeton&gt; ».
 * Sinon : erreur 401.
 */
@RestController
@RequestMapping("/api/auth")
@Slf4j
public class AuthController {

    private final AuthenticationManager authentification;
    private final IAuthService service;
    private final IJwtService jwt;
    private final IAuditService audit;
    private final ITentativesService tentatives;

    public AuthController(AuthenticationManager authentification, IAuthService service, IJwtService jwt,
            IAuditService audit, ITentativesService tentatives) {
        this.authentification = authentification;
        this.service = service;
        this.jwt = jwt;
        this.audit = audit;
        this.tentatives = tentatives;
    }

    @PostMapping("/connexion")
    public ResponseEntity<ReponseConnexion> connexion(@Valid @RequestBody ConnexionRequest demande) {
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
            log.warn("Connexion refusée pour le login « {} »", abrege(demande.login()));
            audit.enregistrer(ActionAudit.CONNEXION_REFUSEE, "Tentative avec le login « " + abrege(demande.login()) + " »");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Pour cette requête seulement, afin que le journal d'audit sache qui vient de se connecter
        SecurityContextHolder.getContext().setAuthentication(resultat);
        tentatives.succes(resultat.getName());
        log.info("Connexion réussie : {}", resultat.getName());
        audit.enregistrer(ActionAudit.CONNEXION, "Connexion réussie");

        return service.utilisateur(resultat.getName())
                .map(u -> ReponseConnexion.bearer(jwt.genererJeton(u.login(), u.role().name()), u))
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    /** Un login tapé par un inconnu peut être très long : on n'en garde que 50 caractères. */
    private static String abrege(String texte) {
        return texte.length() <= 50 ? texte : texte.substring(0, 50) + "…";
    }
}
