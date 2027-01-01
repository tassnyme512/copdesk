package tn.fst.spring.copdesk.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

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

    @Enumerated(EnumType.STRING)
    @Column(name = "type_identite", nullable = false, length = 10)
    private TypeIdentite type = TypeIdentite.PHYSIQUE;

    @Column(name = "date_naissance")
    private LocalDate dateNaissance;

    @Column(length = 30)
    private String nationalite;

    @Column(length = 150)
    private String email;

    @Column(length = 1000)
    private String observations;

    /** Faux pour une personne archivée : elle reste dans la base et dans l'historique des affaires. */
    @Column(nullable = false)
    private boolean actif = true;

    /** Ce qui remplace une donnée sensible pour un grade qui n'y a pas accès. */
    public static final String MASQUE = "••••";

    /** Vrai sur une copie envoyée à un grade qui ne voit pas les données sensibles. Jamais enregistré. */
    @Transient
    private boolean masquee;

    protected Personne() {
    }

    /**
     * Copie à envoyer à un grade inférieur à « Inspecteur » : CIN, téléphone, adresse et date de naissance
     * sont cachés. La copie n'est jamais enregistrée.
     */
    public Personne masquee() {
        Personne copie = new Personne(nom, prenom, masquer(cin), masquer(telephone), masquer(adresse));
        copie.id = id;
        copie.type = type;
        copie.nationalite = nationalite;
        copie.email = email;
        copie.observations = observations;
        copie.actif = actif;
        copie.masquee = true;
        return copie;
    }

    private static String masquer(String valeur) {
        return valeur == null ? null : MASQUE;
    }

    public boolean isMasquee() { return masquee; }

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

    public void completer(String type, LocalDate dateNaissance, String nationalite, String email, String observations) {
        this.type = "MORALE".equals(type) ? TypeIdentite.MORALE : TypeIdentite.PHYSIQUE;
        this.dateNaissance = dateNaissance;
        this.nationalite = nationalite;
        this.email = email;
        this.observations = observations;
    }

    public TypeIdentite getType() { return type; }
    public LocalDate getDateNaissance() { return dateNaissance; }
    public String getNationalite() { return nationalite; }
    public String getEmail() { return email; }
    public String getObservations() { return observations; }
    public boolean isActif() { return actif; }
    public void changerActif(boolean actif) { this.actif = actif; }
    public Long getId() { return id; }
    public String getNom() { return nom; }
    public String getPrenom() { return prenom; }
    public String getCin() { return cin; }
    public String getTelephone() { return telephone; }
    public String getAdresse() { return adresse; }
}