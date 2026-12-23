package com.copdesk.departements;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.ArrayList;
import java.util.List;
import com.copdesk.employes.Employe;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.commissariats.Commissariat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "departement")
@Getter
@Setter
public class Departement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    private String description;

    @OneToMany(mappedBy = "departement")
    @JsonIgnore
    private List<Employe> employes = new ArrayList<>();

    @OneToOne
    @JoinColumn(name = "chef_departement_id", unique = true)
    @JsonIgnore
    private ChefDepartement chefDepartement;

    public void ajouterEmploye(Employe employe) {
        if (employe.getDepartement() != null
                && employe.getDepartement() != this) {
            employe.getDepartement().employes.remove(employe);
        }
        if (!employes.contains(employe)) {
            employes.add(employe);
        }
        employe.setDepartement(this);
    }

    public void retirerEmploye(Employe employe) {
        employes.remove(employe);
        if (employe.getDepartement() == this) {
            employe.setDepartement(null);
        }
    }

    public List<Employe> listeEmployes() {
        return List.copyOf(employes);
    }

    @JsonProperty("chefDepartementId")
    public Long getChefDepartementId() {
        return chefDepartement == null ? null : chefDepartement.getId();
    }

    @ManyToOne(optional = false)
    @JoinColumn(name = "commissariat_id", nullable = false)
    @JsonIgnore
    private Commissariat commissariat;

    @JsonProperty("commissariatId")
    public Long getCommissariatId() {
        return commissariat == null ? null : commissariat.getId();
    }
}