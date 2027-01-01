
package tn.fst.spring.copdesk.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

@Entity
@Table(name = "chefs_departement")
@Getter
@Setter
public class ChefDepartement extends Employe {

    private String fonction;

    private LocalDate dateNomination;
}
