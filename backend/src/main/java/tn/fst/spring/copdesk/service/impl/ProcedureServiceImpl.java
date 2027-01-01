package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.NouvelleProcedure;
import tn.fst.spring.copdesk.dto.ProcedureResume;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.Procedure;
import tn.fst.spring.copdesk.entity.TypePersonne;
import tn.fst.spring.copdesk.entity.TypeProcedure;
import tn.fst.spring.copdesk.repository.ImplicationRepository;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.repository.ProcedureRepository;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.IAffaireService;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IProcedureService;
import lombok.RequiredArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProcedureServiceImpl implements IProcedureService {

    private final ProcedureRepository repository;
    private final PersonneRepository personnes;
    private final ImplicationRepository implications;
    private final IAffaireService affaires;
    private final Acces acces;
    private final IAuditService audit;

    /** Ajoute une procédure à une affaire confiée à l'officier connecté. */
    @Transactional
    @Override
    public ProcedureResume enregistrer(Long affaireId, NouvelleProcedure demande, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = affaires.trouverPourLOfficier(affaireId, compte);
        affaire.verifierOuverte(); // IllegalStateException si elle est clôturée
        verifierPersonne(affaireId, demande);

        // Le premier rapport d'enquête fait passer l'affaire de « Ouverte » à « En enquête ».
        affaire.noterProcedure(demande.type()); // @Transactional enregistre ce changement

        Procedure procedure = new Procedure();
        procedure.setType(demande.type());
        procedure.setDescription(demande.description().trim());
        procedure.setDateProcedure(LocalDateTime.now());
        procedure.setAffaire(affaire);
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
    @Override
    public List<ProcedureResume> historique(Long affaireId, String login) {
        Affaire affaire = affaires.trouver(affaireId, acces.compte(login));
        return repository.findByAffaire_IdOrderByDateProcedureAscIdAsc(affaire.getId()).stream()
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
            throw new IllegalArgumentException(arrestation
                    ? "Choisissez un suspect de l'affaire."
                    : "Choisissez une personne de l'affaire.");
        }
    }
}
