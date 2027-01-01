package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.UtilisateurConnecte;
import java.util.Optional;

/** Ce que les écrans affichent de la personne connectée (nom, rôle, langue). */
public interface IAuthService {

    Optional<UtilisateurConnecte> utilisateur(String login);
}
