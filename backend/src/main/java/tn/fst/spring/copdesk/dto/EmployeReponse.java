package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Administrateur;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.ChefDepartement;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.Employe;
import tn.fst.spring.copdesk.entity.Officier;

import java.time.LocalDate;

/**
 * Ce que l'API renvoie pour un employé. On ne renvoie plus l'entité JPA :
 * ses associations sont chargées à la demande (LAZY) et n'existent plus après la transaction.
 */
public record EmployeReponse(
        Long id,
        String type,
        String matricule,
        String nom,
        String prenom,
        String email,
        String telephone,
        String grade,
        LocalDate dateEmbauche,
        DepartementResume departement,
        String niveauAcces,
        String specialite,
        String fonction,
        LocalDate dateNomination) {

    /** Le département de l'employé, en bref. */
    public record DepartementResume(Long id, String nom, String description,
                                    Long chefDepartementId, Long commissariatId) {
        static DepartementResume depuis(Departement d) {
            return d == null ? null : new DepartementResume(
                    d.getId(), d.getNom(), d.getDescription(), d.getChefDepartementId(), d.getCommissariatId());
        }
    }

    /** À appeler dans une transaction, pendant que le département peut encore être chargé. */
    public static EmployeReponse depuis(Employe e) {
        String niveauAcces = e instanceof Administrateur a ? a.getNiveauAcces() : null;
        String specialite = e instanceof Officier o ? o.getSpecialite() : null;
        String fonction = e instanceof ChefDepartement c ? c.getFonction() : null;
        LocalDate dateNomination = e instanceof ChefDepartement c ? c.getDateNomination()
                : e instanceof ChefCommissariat cc ? cc.getDateNomination() : null;
        return new EmployeReponse(e.getId(), e.getType(), e.getMatricule(), e.getNom(), e.getPrenom(),
                e.getEmail(), e.getTelephone(), e.getGrade(), e.getDateEmbauche(),
                DepartementResume.depuis(e.getDepartement()),
                niveauAcces, specialite, fonction, dateNomination);
    }
}
