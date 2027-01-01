package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.RoleCompte;

/**
 * Ce que le backend renvoie sur la personne connectée. Jamais le mot de passe.
 */
public record UtilisateurConnecte(
        String login,
        String nom,
        String prenom,
        RoleCompte role,
        String langue) {

    public static UtilisateurConnecte depuis(Compte compte) {
        return new UtilisateurConnecte(
                compte.getLogin(),
                compte.getEmploye().getNom(),
                compte.getEmploye().getPrenom(),
                compte.getRole(),
                compte.getLangue());
    }
}
