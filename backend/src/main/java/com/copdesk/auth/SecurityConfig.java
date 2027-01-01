package com.copdesk.auth;

import com.copdesk.comptes.CompteRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

/**
 * Règles de sécurité : tout est fermé, sauf la route de test et la connexion.
 *
 * <p>Pour réserver une route à un rôle : {@code @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")}.
 *
 * <p>Protection CSRF (tâche 1.3) : le backend envoie un cookie XSRF-TOKEN, et le frontend
 * le renvoie dans l'en-tête X-XSRF-TOKEN de chaque POST, PUT et DELETE (voir services/api.ts).
 * Si le cookie manque, le frontend appelle d'abord GET /api/auth/csrf.
 * Sans cet en-tête, la requête est refusée avec l'erreur 403.
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filtres(HttpSecurity http, CompteRepository comptes) throws Exception {
        return http
                .csrf(csrf -> csrf.spa())
                .authorizeHttpRequests(routes -> routes
                        .requestMatchers("/api/sante", "/api/auth/csrf", "/api/auth/connexion").permitAll()
                        // Swagger : la page est libre ; les appels protégés demandent de se connecter d'abord
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(erreurs -> erreurs
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                // Ferme la session d'un compte désactivé pendant qu'il était connecté.
                .addFilterBefore(new CompteActifFilter(comptes), AuthorizationFilter.class)
                .build();
    }

    /** Hache les mots de passe (BCrypt). Sert aussi à créer les comptes (tâche 1.9). */
    @Bean
    PasswordEncoder encodeurMotDePasse() {
        return new BCryptPasswordEncoder();
    }

    /** Vérifie un login et un mot de passe avec les comptes de la base. */
    @Bean
    AuthenticationManager authentification(CompteDetailsService comptes, PasswordEncoder encodeur) {
        DaoAuthenticationProvider fournisseur = new DaoAuthenticationProvider(comptes);
        fournisseur.setPasswordEncoder(encodeur);
        return new ProviderManager(fournisseur);
    }
}
