
package com.copdesk.employes;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;
import com.copdesk.departements.Departement;

@Entity
@Table(name = "chefs_commissariat")
@Getter
@Setter
public class ChefCommissariat extends Employe {

    private LocalDate dateNomination;

    public static void designerChefDepartement(
            Departement departement,
            Employe employe) {
        if (!(employe instanceof ChefDepartement chefDepartement)) {
            throw new IllegalArgumentException(
                    "L'employé doit être de type Chef de département."
            );
        }
        if (departement == null
                || chefDepartement.getDepartement() == null
                || !chefDepartement.getDepartement().getId()
                        .equals(departement.getId())) {
            throw new IllegalArgumentException(
                    "Le chef doit appartenir au département sélectionné."
            );
        }

        ChefDepartement ancienChef = departement.getChefDepartement();
        if (ancienChef != null && !ancienChef.getId().equals(chefDepartement.getId())) {
            ancienChef.setFonction(null);
            ancienChef.setDateNomination(null);
        }
        departement.setChefDepartement(chefDepartement);
        chefDepartement.setFonction("Chef de département");
        chefDepartement.setDateNomination(LocalDate.now());
    }
}
