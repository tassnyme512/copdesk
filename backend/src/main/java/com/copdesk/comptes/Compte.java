package com.copdesk.comptes;

import com.copdesk.employes.Employe;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Le compte qui permet à un employé de se connecter (table compte, créée par V6).
 *
 * <p>Le mot de passe n'est jamais gardé en clair : seulement son hachage BCrypt.
 */
@Entity
@Table(name = "compte")
@Getter
@Setter
public class Compte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String login;

    @Column(name = "mot_de_passe_hash", nullable = false, length = 100)
    private String motDePasseHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RoleCompte role;

    @Column(nullable = false)
    private boolean actif = true;

    /** « fr » ou « ar ». */
    @Column(nullable = false, length = 2)
    private String langue = "fr";

    /** Mauvais mots de passe d'affilée. À 3, le compte est désactivé (bloqué). */
    @Column(name = "tentatives_echouees", nullable = false)
    private int tentativesEchouees;

    /** Un employé a au plus un compte. */
    @OneToOne(optional = false)
    @JoinColumn(name = "employe_id", nullable = false, unique = true)
    private Employe employe;
}
