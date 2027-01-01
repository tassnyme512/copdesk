package com.copdesk.auth;

import java.util.Optional;

/** Ce que les écrans affichent de la personne connectée (nom, rôle, langue). */
public interface IAuthService {

    Optional<UtilisateurConnecte> utilisateur(String login);
}
