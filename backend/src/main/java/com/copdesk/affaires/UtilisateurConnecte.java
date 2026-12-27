package com.copdesk.affaires;

import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Retrouve l'employé qui envoie la requête, à partir du login de la connexion (lot 1). */
@Component
public class UtilisateurConnecte {

    private final AffaireRepository affaires;
    private final EmployeRepository employes;

    public UtilisateurConnecte(AffaireRepository affaires, EmployeRepository employes) {
        this.affaires = affaires;
        this.employes = employes;
    }

    public Employe employe() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return affaires.trouverEmployeId(login)
                .flatMap(employes::findById)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Aucun employé n'est lié à ce compte."));
    }
}
