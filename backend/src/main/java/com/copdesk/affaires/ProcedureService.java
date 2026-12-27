package com.copdesk.affaires;

import com.copdesk.affaires.dto.NouvelleProcedure;
import com.copdesk.affaires.dto.ProcedureResume;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.auth.Acces;
import com.copdesk.comptes.Compte;
import com.copdesk.personnes.ImplicationRepository;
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
    private final ImplicationRepository implications;
    private final AffaireService affaires;
    private final Acces acces;
    private final AuditService audit;

    public ProcedureService(
            ProcedureRepository repository,
            PersonneRepository personnes,
            ImplicationRepository implications,
            AffaireService affaires,
            Acces acces,
            AuditService audit) {
        this.repository = repository;
        this.personnes = personnes;
        this.implications = implications;
        this.affaires = affaires;
        this.acces = acces;
        this.audit = audit;
    }

    /** Ajoute une procédure à une affaire confiée à l'officier connecté. */
    @Transactional
    public ProcedureResume enregistrer(Long affaireId, NouvelleProcedure demande, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = affaires.trouverPourLOfficier(affaireId, compte);
        AffaireService.verifier(affaire::verifierOuverte);
        verifierPersonne(affaireId, demande);

        // Le premier rapport d'enquête fait passer l'affaire de « Ouverte » à « En enquête ».
        affaire.noterProcedure(demande.type()); // @Transactional enregistre ce changement

        Procedure procedure = new Procedure();
        procedure.setType(demande.type());
        procedure.setDescription(demande.description().trim());
        procedure.setDateProcedure(LocalDateTime.now());
        procedure.setAffaireId(affaire.getId());
        procedure.setOfficier(compte.getEmploye());
        if (demande.personneId() != null) {
            procedure.setPersonne(personnes.findById(demande.personneId()).orElseThrow());
        }
        repository.save(procedure);
        audit.enregistrer(ActionAudit.PROCEDURE_AJOUTEE,
                demande.type() + " ajoutée à l'affaire " + affaire.getReference());
        return ProcedureResume.depuis(procedure);
    }

    /** Toutes les procédures d'une affaire, de la plus ancienne à la plus récente. */
    @Transactional(readOnly = true)
    public List<ProcedureResume> historique(Long affaireId, String login) {
        Affaire affaire = affaires.trouver(affaireId, acces.compte(login));
        return repository.findByAffaireIdOrderByDateProcedureAscIdAsc(affaire.getId()).stream()
                .map(ProcedureResume::depuis)
                .toList();
    }

    /** La personne choisie doit être liée à l'affaire et, pour une arrestation, y être suspecte. */
    private void verifierPersonne(Long affaireId, NouvelleProcedure demande) {
        boolean arrestation = demande.type() == TypeProcedure.ARRESTATION;
        if (demande.personneId() == null && !arrestation) {
            return;
        }
        boolean valide = implications.trouverPersonnesDe(affaireId).stream()
                .filter(personne -> !arrestation || personne.getRole().equals(TypePersonne.SUSPECT.name()))
                .anyMatch(personne -> personne.getId().equals(demande.personneId()));
        if (!valide) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, arrestation
                    ? "Choisissez un suspect de l'affaire."
                    : "Choisissez une personne de l'affaire.");
        }
    }
}
