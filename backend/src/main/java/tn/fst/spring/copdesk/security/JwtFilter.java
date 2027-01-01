package tn.fst.spring.copdesk.security;

import tn.fst.spring.copdesk.service.IJwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Lit l'en-tête « Authorization: Bearer &lt;jeton&gt; » de chaque requête.
 *
 * <p>Si le jeton est valide, le compte est relu dans la base : un compte désactivé n'est plus accepté,
 * et un rôle modifié par l'administrateur s'applique tout de suite, sans attendre l'expiration du jeton.
 * Déclaré dans SecurityConfig (pas de @Component, pour ne pas l'exécuter deux fois).
 */
public class JwtFilter extends OncePerRequestFilter {

    private static final String PREFIXE = "Bearer ";

    private final IJwtService jwt;
    private final CompteDetailsService comptes;

    public JwtFilter(IJwtService jwt, CompteDetailsService comptes) {
        this.jwt = jwt;
        this.comptes = comptes;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requete, HttpServletResponse reponse, FilterChain chaine)
            throws ServletException, IOException {
        String entete = requete.getHeader("Authorization");
        if (entete != null && entete.startsWith(PREFIXE)) {
            jwt.loginDuJeton(entete.substring(PREFIXE.length())).ifPresent(login -> identifier(login, requete));
        }
        chaine.doFilter(requete, reponse); // toujours : sans identification, Spring Security répondra 401
    }

    private void identifier(String login, HttpServletRequest requete) {
        try {
            UserDetails compte = comptes.loadUserByUsername(login);
            if (!compte.isEnabled()) {
                return; // compte désactivé depuis la création du jeton
            }
            var identite = new UsernamePasswordAuthenticationToken(compte, null, compte.getAuthorities());
            identite.setDetails(new WebAuthenticationDetailsSource().buildDetails(requete));
            SecurityContextHolder.getContext().setAuthentication(identite);
        } catch (UsernameNotFoundException e) {
            // Compte supprimé : la personne n'est pas identifiée
        }
    }
}
