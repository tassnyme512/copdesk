package com.copdesk.affaires;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

/** Plainte, arrestation ou enquête rédigée par un officier. */
@Entity
@Table(name = "procedure_affaire")
@Getter
@Setter
public class Procedure {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypeProcedure type;

    @Column(nullable = false, length = 4000)
    private String description;

    @Column(name = "date_procedure", nullable = false)
    private LocalDateTime dateProcedure;

    @Column(name = "affaire_id", nullable = false)
    private Long affaireId;

    @Column(name = "officier_id", nullable = false)
    private Long officierId;

    /** La personne visée par l'acte (suspect arrêté, plaignant...), facultative. */
    @Column(name = "personne_id")
    private Long personneId;
}
