package com.copdesk.auth;

import com.copdesk.commissariats.CommissariatRepository;
import com.copdesk.comptes.Compte;
import com.copdesk.comptes.CompteRepository;
import com.copdesk.employes.Grades;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Qui est connecté, et quel est son périmètre. Le serveur ne fait jamais confiance au navigateur pour cela. */
@Service
public class Acces {

    private final CompteRepository comptes;
    private final CommissariatRepository commissariats;

    public Acces(CompteRepository comptes, CommissariatRepository commissariats) {
        this.comptes = comptes;
        this.commissariats = commissariats;
    }

    @Transactional(readOnly = true)
    public Compte compte(String login) {
        return comptes.findByLogin(login)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    /** Le grade de la personne lui permet-il de voir les données sensibles (CIN, téléphone…) ? */
    @Transactional(readOnly = true)
    public boolean voitDonneesSensibles(String login) {
        return Grades.voitDonneesSensibles(compte(login).getEmploye().getGrade());
    }

    /** Le commissariat de la personne : celui qu'elle dirige, sinon celui de son département. */
    @Transactional(readOnly = true)
    public Long commissariatId(String login) {
        var employe = compte(login).getEmploye();
        return commissariats.idDirigePar(employe.getId()).orElseGet(() -> {
            if (employe.getDepartement() == null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Aucun commissariat n'est rattaché à ce compte.");
            }
            return employe.getDepartement().getCommissariatId();
        });
    }
}
