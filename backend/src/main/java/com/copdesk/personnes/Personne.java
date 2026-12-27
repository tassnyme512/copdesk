package com.copdesk.personnes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "personne")
public class Personne {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 100)
    private String prenom;

    @Column(unique = true, length = 20)
    private String cin;

    @Column(length = 30)
    private String telephone;

    @Column(length = 255)
    private String adresse;

    @Column(name = "date_naissance")
    private LocalDate dateNaissance;

    @Column(length = 30)
    private String nationalite;

    @Column(length = 255)
    private String email;

    @Column(length = 500)
    private String observations;

    @Column(nullable = false)
    private boolean actif = true;

    protected Personne() {
    }

    public Personne(String nom, String prenom, String cin, String telephone, String adresse) {
        this.nom = nom;
        this.prenom = prenom;
        this.cin = cin;
        this.telephone = telephone;
        this.adresse = adresse;
    }

    public void modifier(String nom, String prenom, String cin, String telephone, String adresse) {
        this.nom = nom;
        this.prenom = prenom;
        this.cin = cin;
        this.telephone = telephone;
        this.adresse = adresse;
    }

    public void completer(LocalDate dateNaissance, String nationalite, String email,
                          String observations, boolean actif) {
        this.dateNaissance = dateNaissance;
        this.nationalite = nationalite;
        this.email = email;
        this.observations = observations;
        this.actif = actif;
    }

    public Long getId() { return id; }
    public String getNom() { return nom; }
    public String getPrenom() { return prenom; }
    public String getCin() { return cin; }
    public String getTelephone() { return telephone; }
    public String getAdresse() { return adresse; }
    public LocalDate getDateNaissance() { return dateNaissance; }
    public String getNationalite() { return nationalite; }
    public String getEmail() { return email; }
    public String getObservations() { return observations; }
    public boolean isActif() { return actif; }
}