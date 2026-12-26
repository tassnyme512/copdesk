package com.copdesk.comptes;

import com.copdesk.departements.Departement;
import com.copdesk.employes.Employe;
import java.time.LocalDate;

/** Tâche 1.11 : ce que la page « Mon profil » affiche. Jamais le mot de passe. */
public record ProfilResume(
        String login,
        RoleCompte role,
        boolean actif,
        String langue,
        String matricule,
        String nom,
        String prenom,
        String grade,
        String email,
        String telephone,
        LocalDate dateEmbauche,
        String departement,
        String commissariat) {

    public static ProfilResume depuis(Compte compte) {
        Employe e = compte.getEmploye();
        Departement d = e.getDepartement();
        return new ProfilResume(
                compte.getLogin(),
                compte.getRole(),
                compte.isActif(),
                compte.getLangue(),
                e.getMatricule(),
                e.getNom(),
                e.getPrenom(),
                e.getGrade(),
                e.getEmail(),
                e.getTelephone(),
                e.getDateEmbauche(),
                d == null ? null : d.getNom(),
                d == null || d.getCommissariat() == null ? null : d.getCommissariat().getNom());
    }
}
