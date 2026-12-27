package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.affaires.dto.NouvelleAffaire;
import com.copdesk.departements.Departement;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.employes.ChefCommissariat;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.employes.Officier;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.auth.Acces;
import com.copdesk.comptes.Compte;
import com.copdesk.comptes.RoleCompte;
import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.employes.Officier;
import com.copdesk.personnes.ImplicationRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AffaireService {

    /** Les plus récentes en premier. */
    private static final Sort RECENTES = Sort.by("dateCreation", "id").descending();

    private final AffaireRepository repository;
    private final EmployeRepository employes;
    private final DepartementRepository departements;
    private final UtilisateurConnecte utilisateur;

    public AffaireService(
            AffaireRepository repository,
            EmployeRepository employes,
            DepartementRepository departements,
            UtilisateurConnecte utilisateur) {
        this.repository = repository;
        this.employes = employes;
        this.departements = departements;
        this.utilisateur = utilisateur;
    }

    /** Les affaires que l'utilisateur connecté a le droit de voir. */
    public List<AffaireResume> lister() {
        return affairesDe(utilisateur.employe()).stream()
    private final ProcedureRepository procedures;
    private final EmployeRepository employes;
    private final Acces acces;
    private final ImplicationRepository implications;
    private final AuditService audit;

    public AffaireService(AffaireRepository repository, ProcedureRepository procedures,
            EmployeRepository employes, Acces acces, AuditService audit,
            ImplicationRepository implications) {
        this.implications = implications;
        this.repository = repository;
        this.procedures = procedures;
        this.employes = employes;
        this.acces = acces;
        this.audit = audit;
    }

    /** Les affaires que cette personne a le droit de voir. */
    @Transactional(readOnly = true)
    public List<AffaireResume> lister(String login) {
        Compte compte = acces.compte(login);
        return repository.findAllByOrderByDateCreationDescIdDesc().stream()
                .filter(a -> visible(a, compte))
                .map(AffaireResume::depuis)
                .toList();
    }

    public AffaireDetail consulter(Long id) {
        return versDetail(trouver(id));
    }

    /** Le chef crée une affaire « Ouverte » dans le département qu'il dirige. */
    public AffaireDetail creer(NouvelleAffaire demande) {
        Employe chef = utilisateur.employe();
        Departement departement = departements.findByChefDepartement_Id(chef.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Vous ne dirigez aucun département."));

        String reference = demande.reference().trim();
        if (repository.existsByReference(reference)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette référence existe déjà.");
        }

        Affaire affaire = new Affaire();
        affaire.setReference(reference);
        affaire.setDescription(demande.description().trim());
        affaire.setDateCreation(LocalDate.now());
        affaire.setStatut(StatutAffaire.OUVERTE);
        affaire.setCommissariatId(departement.getCommissariatId());
        affaire.setCreateurId(chef.getId());
        affaire.setDepartement(departement);
        return versDetail(repository.save(affaire));
    }

    /** Le chef confie une affaire à un officier de son département. */
    @Transactional
    public AffaireDetail affecter(Long id, Long officierId) {
        Affaire affaire = trouver(id);
        verifierNonCloturee(affaire);
        Employe employe = employes.findById(officierId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officier introuvable."));

        if (!(employe instanceof Officier officier)
                || officier.getDepartement() == null
                || !officier.getDepartement().getId().equals(affaire.getDepartement().getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Choisissez un officier de votre département.");
        }

        affaire.getOfficiers().add(officier);
        return versDetail(repository.save(affaire));
    }

    /** L'officier clôture une affaire « En enquête ». */
    @Transactional
    public AffaireDetail cloturer(Long id) {
        return changerStatut(id, StatutAffaire.EN_ENQUETE, StatutAffaire.CLOTUREE);
    }

    /** L'officier archive une affaire « Clôturée ». Rien n'est supprimé. */
    @Transactional
    public AffaireDetail archiver(Long id) {
        return changerStatut(id, StatutAffaire.CLOTUREE, StatutAffaire.ARCHIVEE);
    }

    /** Passe au statut suivant, seulement si l'affaire est au statut attendu : sinon, erreur 409. */
    private AffaireDetail changerStatut(Long id, StatutAffaire attendu, StatutAffaire suivant) {
        Affaire affaire = trouver(id);
        if (affaire.getStatut() != attendu) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Le statut de l'affaire doit être " + attendu + ".");
        }
        affaire.setStatut(suivant);
        return versDetail(repository.save(affaire));
    }

    /** Une affaire clôturée ou archivée ne peut plus être modifiée. */
    void verifierNonCloturee(Affaire affaire) {
        if (affaire.getStatut() == StatutAffaire.CLOTUREE || affaire.getStatut() == StatutAffaire.ARCHIVEE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette affaire est clôturée.");
        }
    }

    /** Une affaire, si l'utilisateur a le droit de la voir : 404 si elle n'existe pas, 403 si elle n'est pas à lui. */
    Affaire trouver(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Affaire introuvable.");
        }
        return affairesDe(utilisateur.employe()).stream()
                .filter(affaire -> affaire.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Vous n'avez pas accès à cette affaire."));
    }

    private AffaireDetail versDetail(Affaire affaire) {
        return AffaireDetail.depuis(affaire, employes.findById(affaire.getCreateurId()).orElseThrow());
    }

    /** La seule règle qui dit qui voit quoi. */
    private List<Affaire> affairesDe(Employe employe) {
        if (employe instanceof Officier) {
            return repository.findByOfficiers_Id(employe.getId(), RECENTES);
        }
        if (employe instanceof ChefDepartement) {
            return repository.findByDepartement_ChefDepartement_Id(employe.getId(), RECENTES);
        }
        if (employe instanceof ChefCommissariat) {
            return repository.duCommissariatDirigePar(employe.getId());
        }
        return repository.findAll(RECENTES); // administrateur
    @Transactional(readOnly = true)
    public AffaireDetail detail(Long id, String login, List<AffaireDetail.Implique> personnes) {
        Compte compte = acces.compte(login);
        Affaire affaire = visibleOuRefus(id, compte);
        boolean chef = estChefDe(affaire, compte);
        boolean ouverte = affaire.getStatut() == StatutAffaire.OUVERTE || affaire.getStatut() == StatutAffaire.EN_ENQUETE;
        return new AffaireDetail(
                AffaireResume.depuis(affaire),
                affaire.getOfficiers().stream().map(AffaireService::membre).toList(),
                chef ? equipe(affaire).stream().map(AffaireService::membre).toList() : List.of(),
                procedures.findAllByAffaireIdOrderByDateProcedureDesc(id).stream()
                        .map(p -> new AffaireDetail.Acte(p.getId(), p.getType().name(), p.getDescription(), p.getDateProcedure(),
                                employes.findById(p.getOfficierId()).map(e -> e.getPrenom() + " " + e.getNom()).orElse(null),
                                personnes.stream().filter(i -> Objects.equals(i.id(), p.getPersonneId()))
                                        .map(AffaireDetail.Implique::nom).findFirst().orElse(null)))
                        .toList(),
                personnes,
                chef && ouverte,
                estTraitant(affaire, compte) && ouverte,
                chef && affaire.getStatut() == StatutAffaire.CLOTUREE);
    }

    public record Suivi(Long officierId, String officier, List<AffaireResume> affaires) {
    }

    @Transactional(readOnly = true)
    public List<Suivi> suivi(String login) {
        Compte compte = acces.compte(login);
        var departement = compte.getEmploye().getDepartement();
        if (departement == null) {
            return List.of();
        }
        var affaires = repository.findAllByOrderByDateCreationDescIdDesc();
        return employes.findAllByDepartement_Id(departement.getId()).stream()
                .filter(Officier.class::isInstance)
                .map(o -> new Suivi(o.getId(), o.getPrenom() + " " + o.getNom(), affaires.stream()
                        .filter(a -> estChefDe(a, compte) && a.estConfieeA(o.getId()))
                        .map(AffaireResume::depuis)
                        .toList()))
                .toList();
    }

    /** Le chef de département crée l'affaire dans son département. */
    @Transactional
    public AffaireResume creer(String description, String login) {
        Compte compte = acces.compte(login);
        var departement = compte.getEmploye().getDepartement();
        if (departement == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous n'avez pas de département.");
        }
        Affaire affaire = new Affaire();
        affaire.setReference("PV-" + System.currentTimeMillis());
        affaire.setDescription(description.trim());
        affaire.setDateCreation(LocalDate.now());
        affaire.setStatut(StatutAffaire.OUVERTE);
        affaire.setCommissariatId(departement.getCommissariatId());
        affaire.setCreateurId(compte.getEmploye().getId());
        affaire.setDepartement(departement);
        repository.save(affaire);
        affaire.setReference("PV-%d-%04d".formatted(LocalDate.now().getYear(), 1000 + affaire.getId()));
        audit.enregistrer(ActionAudit.AFFAIRE_CREEE, "Affaire " + affaire.getReference() + " créée");
        return AffaireResume.depuis(affaire);
    }

    @Transactional
    public void affecter(Long id, List<Long> officierIds, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = visibleOuRefus(id, compte);
        if (!estChefDe(affaire, compte)) {
            throw refus();
        }
        regle(affaire::verifierOuverte);
        var choisis = new LinkedHashSet<>(equipe(affaire).stream()
                .filter(o -> officierIds.contains(o.getId()))
                .toList());
        if (choisis.size() != new LinkedHashSet<>(officierIds).size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choisissez des officiers de votre département.");
        }
        affaire.getOfficiers().clear();
        affaire.getOfficiers().addAll(choisis);
        audit.enregistrer(ActionAudit.AFFAIRE_AFFECTEE, "Affaire " + affaire.getReference() + " affectée");
    }

    @Transactional
    public void ajouterProcedure(Long id, TypeProcedure type, String description, Long personneId, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = exigerTraitant(id, compte);
        if (type == TypeProcedure.ARRESTATION && personneId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indiquez la personne arrêtée.");
        }
        if (personneId != null && !implications.existsByAffaireIdAndPersonneId(id, personneId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La personne doit d'abord être liée à l'affaire.");
        }
        regle(() -> affaire.noterProcedure(type));
        Procedure procedure = new Procedure();
        procedure.setAffaireId(id);
        procedure.setOfficierId(compte.getEmploye().getId());
        procedure.setType(type);
        procedure.setPersonneId(personneId);
        procedure.setDescription(description.trim());
        procedure.setDateProcedure(LocalDateTime.now());
        procedures.save(procedure);
        audit.enregistrer(ActionAudit.PROCEDURE_AJOUTEE, type + " ajoutée à l'affaire " + affaire.getReference());
    }

    @Transactional
    public void cloturer(Long id, String login) {
        Affaire affaire = exigerTraitant(id, acces.compte(login));
        regle(affaire::cloturer);
        audit.enregistrer(ActionAudit.AFFAIRE_CLOTUREE, "Affaire " + affaire.getReference() + " clôturée");
    }

    @Transactional
    public void archiver(Long id, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = visibleOuRefus(id, compte);
        if (!estChefDe(affaire, compte)) {
            throw refus();
        }
        regle(affaire::archiver);
        audit.enregistrer(ActionAudit.AFFAIRE_ARCHIVEE, "Affaire " + affaire.getReference() + " archivée");
    }

    /** Pour lier une personne : l'officier chargé de l'affaire ou le chef du département. */
    @Transactional(readOnly = true)
    public void exigerDroitDeLier(Long id, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = visibleOuRefus(id, compte);
        if (!estTraitant(affaire, compte) && !estChefDe(affaire, compte)) {
            throw refus();
        }
        regle(affaire::verifierOuverte);
    }

    private Affaire exigerTraitant(Long id, Compte compte) {
        Affaire affaire = visibleOuRefus(id, compte);
        if (!estTraitant(affaire, compte)) {
            throw refus();
        }
        return affaire;
    }

    private Affaire visibleOuRefus(Long id, Compte compte) {
        Affaire affaire = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Affaire introuvable."));
        if (!visible(affaire, compte)) {
            throw refus();
        }
        return affaire;
    }

    private boolean visible(Affaire affaire, Compte compte) {
        return switch (compte.getRole()) {
            case ADMINISTRATEUR -> true;
            case CHEF_COMMISSARIAT -> Objects.equals(affaire.getCommissariatId(), acces.commissariatId(compte.getLogin()));
            case CHEF_DEPARTEMENT -> estChefDe(affaire, compte);
            case OFFICIER -> estTraitant(affaire, compte);
        };
    }

    private static boolean estChefDe(Affaire affaire, Compte compte) {
        var departement = compte.getEmploye().getDepartement();
        return compte.getRole() == RoleCompte.CHEF_DEPARTEMENT
                && departement != null
                && affaire.getDepartement() != null
                && Objects.equals(affaire.getDepartement().getId(), departement.getId());
    }

    private static boolean estTraitant(Affaire affaire, Compte compte) {
        return compte.getRole() == RoleCompte.OFFICIER && affaire.estConfieeA(compte.getEmploye().getId());
    }

    private List<Officier> equipe(Affaire affaire) {
        return employes.findAllByDepartement_Id(affaire.getDepartement().getId()).stream()
                .filter(Officier.class::isInstance)
                .map(Officier.class::cast)
                .toList();
    }

    private static AffaireDetail.Membre membre(Employe o) {
        return new AffaireDetail.Membre(o.getId(), o.getPrenom() + " " + o.getNom(), o.getGrade());
    }

    private static void regle(Runnable action) {
        try {
            action.run();
        } catch (IllegalStateException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, e.getMessage());
        }
    }

    private static ResponseStatusException refus() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette affaire n'est pas dans votre périmètre.");
    }
}
