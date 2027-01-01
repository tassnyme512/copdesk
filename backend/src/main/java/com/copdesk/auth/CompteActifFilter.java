package com.copdesk.auth;

import com.copdesk.comptes.Compte;
import com.copdesk.comptes.CompteRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Si l'administrateur désactive un compte ou change son rôle pendant que la personne est connectée,
 * sa session est fermée dès sa requête suivante (réponse 401) : elle se reconnecte avec ses nouveaux droits.
 * Déclaré dans SecurityConfig (pas de @Component, pour ne pas l'exécuter deux fois).
 */
public class CompteActifFilter extends OncePerRequestFilter {

    private final CompteRepository comptes;

    public CompteActifFilter(CompteRepository comptes) {
        this.comptes = comptes;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requete, HttpServletResponse reponse, FilterChain suite)
            throws ServletException, IOException {
        Authentication connexion = SecurityContextHolder.getContext().getAuthentication();
        boolean connecte = connexion != null && connexion.isAuthenticated()
                && !(connexion instanceof AnonymousAuthenticationToken);
        if (connecte && !toujoursValide(connexion)) {
            new SecurityContextLogoutHandler().logout(requete, reponse, connexion);
            reponse.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        suite.doFilter(requete, reponse);
    }

    /** Le compte existe, est actif, et a toujours le rôle donné à la connexion. */
    private boolean toujoursValide(Authentication connexion) {
        return comptes.findByLogin(connexion.getName())
                .filter(Compte::isActif)
                .map(c -> connexion.getAuthorities().stream()
                        .anyMatch(a -> ("ROLE_" + c.getRole().name()).equals(a.getAuthority())))
                .orElse(false);
    }
}
