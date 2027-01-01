package tn.fst.spring.copdesk.service;

import java.util.Optional;

/** Crée et vérifie les jetons JWT de connexion (cours, séance 9). Implémenté par JwtServiceImpl. */
public interface IJwtService {

    /** Un jeton signé : sub = login, role, iat (création) et exp (expiration). Jamais de mot de passe dedans. */
    String genererJeton(String login, String role);

    /** Le login contenu dans le jeton, s'il est bien signé et pas expiré ; sinon vide. */
    Optional<String> loginDuJeton(String jeton);
}
