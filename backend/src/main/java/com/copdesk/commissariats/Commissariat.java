package com.copdesk.commissariats;

import com.copdesk.employes.ChefCommissariat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "commissariat")
@Getter
@Setter
public class Commissariat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nom;

    @Column(length = 255)
    private String adresse;

    @Column(length = 30)
    private String telephone;

    /** Association « dirige » du diagramme : le chef de commissariat (colonne chef_id). */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chef_id", unique = true)
    @JsonIgnore
    private ChefCommissariat chef;
}
