package com.copdesk.affaires;

import com.copdesk.employes.Employe;
import com.copdesk.personnes.Personne;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

/** Une plainte, un rapport d'enquête ou une arrestation. « procedure » est un mot réservé en SQL. */
@Entity
@Table(name = "procedure_affaire")
@Getter
@Setter
public class Procedure {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeProcedure type;

    @Column(nullable = false)
    private String description;

    @Column(name = "date_procedure", nullable = false)
    private LocalDateTime dateProcedure;

    @Column(name = "affaire_id", nullable = false)
    private Long affaireId;

    /** L'officier qui a rédigé la procédure. Type Employe, car il peut devenir chef plus tard (V11). */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "officier_id", nullable = false)
    private Employe officier;

    /** Le suspect arrêté ou le plaignant, par exemple ; peut être vide. */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "personne_id")
    private Personne personne;
}
