package tn.fst.spring.copdesk.entity;

import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.FetchType;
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

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "affaire_id", nullable = false)
    private Affaire affaire;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "personne_id", nullable = false)
    private Personne personne;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypePersonne role;

    @Column(name = "date_implication", nullable = false)
    private LocalDate dateImplication;

    @Column(length = 500)
    private String remarque;

    protected Implication() {
    }

    public Implication(Affaire affaire, Personne personne, TypePersonne role, String remarque) {
        this.affaire = affaire;
        this.personne = personne;
        this.role = role;
        this.dateImplication = LocalDate.now();
        this.remarque = remarque;
    }

    public Long getId() { return id; }
    public Affaire getAffaire() { return affaire; }
    public Personne getPersonne() { return personne; }
    public Long getAffaireId() { return affaire.getId(); }
    public Long getPersonneId() { return personne.getId(); }
    public TypePersonne getRole() { return role; }
}