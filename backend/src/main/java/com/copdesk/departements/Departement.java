package com.copdesk.departements;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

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

    /** Commissariat du département : obligatoire dans la base. */
    @Column(name = "commissariat_id", nullable = false)
    private Long commissariatId;
}