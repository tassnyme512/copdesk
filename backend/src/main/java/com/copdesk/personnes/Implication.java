package com.copdesk.personnes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

/** Lien entre une personne et une affaire, avec son rôle. Table « implication » (V6). */
@Entity
@Table(name = "implication")
public class Implication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "affaire_id", nullable = false)
    private Long affaireId;

    @Column(name = "personne_id", nullable = false)
    private Long personneId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypePersonne role;

    @Column(name = "date_implication", nullable = false)
    private LocalDate dateImplication;

    @Column(length = 500)
    private String remarque;

    protected Implication() {
    }

    public Implication(Long affaireId, Long personneId, TypePersonne role, String remarque) {
        this.affaireId = affaireId;
        this.personneId = personneId;
        this.role = role;
        this.dateImplication = LocalDate.now();
        this.remarque = remarque;
    }

    public Long getId() { return id; }
    public Long getAffaireId() { return affaireId; }
    public Long getPersonneId() { return personneId; }
    public TypePersonne getRole() { return role; }
}