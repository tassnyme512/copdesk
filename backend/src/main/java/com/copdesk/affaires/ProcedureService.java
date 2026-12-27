package com.copdesk.affaires;

import com.copdesk.affaires.dto.NouvelleProcedure;
import com.copdesk.affaires.dto.ProcedureResume;
import com.copdesk.employes.Officier;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProcedureService {

    private final ProcedureRepository repository;
    private final AffaireService affaires;
    private final UtilisateurConnecte utilisateur;

    public ProcedureService(
            ProcedureRepository repository, AffaireService affaires, UtilisateurConnecte utilisateur) {
        this.repository = repository;
        this.affaires = affaires;
        this.utilisateur = utilisateur;
    }

    /** Ajoute une procédure à une affaire confiée à l'officier connecté. */
    @Transactional
    public ProcedureResume enregistrer(Long affaireId, NouvelleProcedure demande) {
        Affaire affaire = affaires.trouver(affaireId);
        if (demande.type() == TypeProcedure.ARRESTATION) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce type de procédure n'est pas encore géré.");
        }

        // Le premier rapport d'enquête fait passer l'affaire de « Ouverte » à « En enquête ».
        if (demande.type() == TypeProcedure.ENQUETE && affaire.getStatut() == StatutAffaire.OUVERTE) {
            affaire.setStatut(StatutAffaire.EN_ENQUETE); // @Transactional enregistre ce changement
        }

        Procedure procedure = new Procedure();
        procedure.setType(demande.type());
        procedure.setDescription(demande.description().trim());
        procedure.setDateProcedure(LocalDateTime.now());
        procedure.setAffaireId(affaire.getId());
        procedure.setOfficier((Officier) utilisateur.employe()); // le Controller n'accepte que les officiers
        return ProcedureResume.depuis(repository.save(procedure));
    }
}
