package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.service.IJwtService;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Jetons JWT signés avec HMAC-SHA256 (bibliothèque jjwt 0.12).
 * La clé secrète vient du fichier .env (JWT_SECRET) : elle n'est jamais publiée sur Git.
 */
@Service
public class JwtServiceImpl implements IJwtService {

    private final SecretKey cle;
    private final Duration duree;

    public JwtServiceImpl(
            @Value("${copdesk.jwt.secret}") String secret,
            @Value("${copdesk.jwt.duree-minutes:480}") long dureeMinutes) {
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException("JWT_SECRET doit contenir au moins 32 caractères (fichier .env).");
        }
        this.cle = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.duree = Duration.ofMinutes(dureeMinutes);
    }

    @Override
    public String genererJeton(String login, String role) {
        Instant maintenant = Instant.now();
        return Jwts.builder()
                .subject(login)
                .claim("role", role)
                .issuedAt(Date.from(maintenant))
                .expiration(Date.from(maintenant.plus(duree)))
                .signWith(cle)
                .compact();
    }

    @Override
    public Optional<String> loginDuJeton(String jeton) {
        try {
            return Optional.ofNullable(Jwts.parser()
                    .verifyWith(cle)
                    .build()
                    .parseSignedClaims(jeton)
                    .getPayload()
                    .getSubject());
        } catch (JwtException | IllegalArgumentException e) {
            // Jeton faux, modifié ou expiré : la personne n'est pas identifiée (réponse 401)
            return Optional.empty();
        }
    }
}
