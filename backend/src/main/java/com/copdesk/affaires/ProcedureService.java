package com.copdesk.affaires;

import com.copdesk.affaires.dto.NouvelleProcedure;
import com.copdesk.affaires.dto.PersonneAffaire;
import com.copdesk.affaires.dto.ProcedureResume;
import com.copdesk.employes.Officier;
import com.copdesk.personnes.PersonneRepository;
import com.copdesk.personnes.TypePersonne;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProcedureService {

    private final ProcedureRepository repository;
    private final PersonneRepository personnes;
    private final AffaireService affaires;
    private final UtilisateurConnecte utilisateur;

    public ProcedureService(
            ProcedureRepository repository,
            PersonneRepository personnes,
            AffaireService affaires,
            UtilisateurConnecte utilisateur) {
        this.repository = repository;
        this.personnes = personnes;
        this.affaires = affaires;
        this.utilisateur = utilisateur;
    }

    /** Ajoute une procédure à une affaire confiée à l'officier connecté. */
    @Transactional
    public ProcedureResume enregistrer(Long affaireId, NouvelleProcedure demande) {
        Affaire affaire = affaires.trouver(affaireId);
        affaires.verifierNonCloturee(affaire);
        verifierPersonne(affaireId, demande);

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
        if (demande.personneId() != null) {
            procedure.setPersonne(personnes.findById(demande.personneId()).orElseThrow());
        }
        return ProcedureResume.depuis(repository.save(procedure));
    }

    /** Toutes les procédures d'une affaire, de la plus ancienne à la plus récente. */
    public List<ProcedureResume> historique(Long affaireId) {
        Affaire affaire = affaires.trouver(affaireId);
        return repository.findByAffaireIdOrderByDateProcedureAscIdAsc(affaire.getId()).stream()
                .map(ProcedureResume::depuis)
                .toList();
    }

    /** Les personnes que l'officier peut choisir dans le formulaire. */
    public List<PersonneAffaire> personnes(Long affaireId) {
        return repository.personnesDe(affaires.trouver(affaireId).getId());
    }

    /** La personne choisie doit être liée à l'affaire et, pour une arrestation, y être suspecte. */
    private void verifierPersonne(Long affaireId, NouvelleProcedure demande) {
        boolean arrestation = demande.type() == TypeProcedure.ARRESTATION;
        if (demande.personneId() == null && !arrestation) {
            return;
        }
        boolean valide = repository.personnesDe(affaireId).stream()
                .filter(personne -> !arrestation || personne.getRole().equals(TypePersonne.SUSPECT.name()))
                .anyMatch(personne -> personne.getId().equals(demande.personneId()));
        if (!valide) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, arrestation
                    ? "Choisissez un suspect de l'affaire."
                    : "Choisissez une personne de l'affaire.");
        }
    }
}
