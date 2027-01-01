package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.RoleCompte;
/**
 * Une ligne de la liste des comptes. Ne contient jamais le mot de passe haché.
 */
public record CompteResume(
        Long id,
        String login,
        RoleCompte role,
        boolean actif,
        String langue,
        String matricule,
        String nom,
        String prenom) {

    public static CompteResume depuis(Compte compte) {
        return new CompteResume(
                compte.getId(),
                compte.getLogin(),
                compte.getRole(),
                compte.isActif(),
                compte.getLangue(),
                compte.getEmploye().getMatricule(),
                compte.getEmploye().getNom(),
                compte.getEmploye().getPrenom());
    }
}
