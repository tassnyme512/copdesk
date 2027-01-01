package tn.fst.spring.copdesk.security;

import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.Grades;
import tn.fst.spring.copdesk.repository.CommissariatRepository;
import tn.fst.spring.copdesk.repository.CompteRepository;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Qui est connecté, et quel est son périmètre. Le serveur ne fait jamais confiance au navigateur pour cela. */
@Component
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
                .orElseThrow(() -> new AuthenticationCredentialsNotFoundException("Compte introuvable : reconnectez-vous."));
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
                throw new AccessDeniedException("Aucun commissariat n'est rattaché à ce compte.");
            }
            return employe.getDepartement().getCommissariatId();
        });
    }
}
