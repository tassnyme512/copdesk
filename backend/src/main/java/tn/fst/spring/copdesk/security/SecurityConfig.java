package tn.fst.spring.copdesk.security;

import tn.fst.spring.copdesk.service.IJwtService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Sécurité par jeton JWT (cours, séance 9).
 *
 * <ul>
 *   <li>POST /api/auth/connexion est libre : il renvoie le jeton.</li>
 *   <li>Toutes les autres routes demandent l'en-tête « Authorization: Bearer &lt;jeton&gt; » (sinon 401).</li>
 *   <li>Sans session (STATELESS) : le serveur ne garde rien, le jeton suffit. Donc pas de cookie, et pas de CSRF.</li>
 *   <li>Pour réserver une route à un rôle : {@code @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")} (sinon 403).</li>
 * </ul>
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filtres(HttpSecurity http, IJwtService jwt, CompteDetailsService comptes) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(routes -> routes
                        .requestMatchers("/api/auth/connexion").permitAll()
                        // Swagger : la page est libre ; bouton « Authorize » pour coller le jeton
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(erreurs -> erreurs
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .addFilterBefore(new JwtFilter(jwt, comptes), UsernamePasswordAuthenticationFilter.class)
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
