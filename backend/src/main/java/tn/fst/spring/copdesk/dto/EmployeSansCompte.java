package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Administrateur;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.ChefDepartement;
import tn.fst.spring.copdesk.entity.Employe;
import tn.fst.spring.copdesk.entity.RoleCompte;

/**
 * Tâche 1.9 : un employé que l'on peut choisir dans « Nouveau compte ».
 * {@code roleConseille} est le rôle qui correspond à son type d'employé.
 */
public record EmployeSansCompte(
        Long id,
        String matricule,
        String nom,
        String prenom,
        String grade,
        RoleCompte roleConseille) {

    public static EmployeSansCompte depuis(Employe e) {
        return new EmployeSansCompte(e.getId(), e.getMatricule(), e.getNom(), e.getPrenom(), e.getGrade(), role(e));
    }

    private static RoleCompte role(Employe e) {
        if (e instanceof Administrateur) {
            return RoleCompte.ADMINISTRATEUR;
        }
        if (e instanceof ChefCommissariat) {
            return RoleCompte.CHEF_COMMISSARIAT;
        }
        if (e instanceof ChefDepartement) {
            return RoleCompte.CHEF_DEPARTEMENT;
        }
        return RoleCompte.OFFICIER;
    }
}
