
package com.copdesk.employes;

import com.copdesk.departements.Departement;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

@Entity
@Table(name = "employes")
@Inheritance(strategy = InheritanceType.JOINED)
@Getter
@Setter
public abstract class Employe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String matricule;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    private String email;

    private String telephone;

    @Column(nullable = false)
    private String grade;

    private LocalDate dateEmbauche;

    @ManyToOne
    @JoinColumn(name = "departement_id")
    private Departement departement;

    public String getType() {
        if (this instanceof ChefDepartement) return "CHEF_DEPARTEMENT";
        if (this instanceof ChefCommissariat) return "CHEF_COMMISSARIAT";
        if (this instanceof Administrateur) return "ADMINISTRATEUR";
        if (this instanceof Officier) return "OFFICIER";
        throw new IllegalStateException("Type d'employé inconnu.");
    }
}
