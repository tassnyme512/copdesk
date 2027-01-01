package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.affaires.dto.NouvelleAffaire;
import com.copdesk.affaires.dto.PageAffaires;
import com.copdesk.affaires.dto.OfficierResume;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.auth.Acces;
import com.copdesk.comptes.Compte;
import com.copdesk.commissariats.Commissariat;
import com.copdesk.commissariats.CommissariatRepository;
import com.copdesk.comptes.RoleCompte;
import com.copdesk.cooperation.DemandeCooperationRepository;
import com.copdesk.cooperation.StatutDemande;
import com.copdesk.departements.Departement;
import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.employes.Officier;
import com.copdesk.personnes.ImplicationRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Root;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.List;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AffaireService {

    private final AffaireRepository repository;
    private final EmployeRepository employes;
    private final ImplicationRepository implications;
    private final Acces acces;
    private final AuditService audit;
    private final DemandeCooperationRepository cooperations;
    private final CommissariatRepository commissariats;

    public AffaireService(
            AffaireRepository repository,
            EmployeRepository employes,
            ImplicationRepository implications,
            Acces acces,
            AuditService audit,
            DemandeCooperationRepository cooperations,
            CommissariatRepository commissariats) {
        this.cooperations = cooperations;
        this.commissariats = commissariats;
        this.repository = repository;
        this.employes = employes;
        this.implications = implications;
        this.acces = acces;
        this.audit = audit;
    }

    /** Les plus récentes en premier. */
    private static final Sort TRI = Sort.by(Sort.Order.desc("dateCreation"), Sort.Order.desc("id"));

    /** Pour la liste des départements présents dans les affaires visibles. */
    @PersistenceContext
    private EntityManager entityManager;

    /** Les affaires que la personne connectée a le droit de voir : la base fait le tri (voir Perimetre). */
    @Transactional(readOnly = true)
    public List<AffaireResume> lister(String login) {
        return repository.findAll(perimetre(acces.compte(login)), TRI).stream()
                .map(AffaireResume::depuis)
                .toList();
    }

    /** Une page de la liste des affaires, filtrée et paginée par la base. */
    @Transactional(readOnly = true)
    public PageAffaires page(
            String login, int page, int taille, String recherche, StatutAffaire statut, String departement) {
        Specification<Affaire> perimetre = perimetre(acces.compte(login));
        int numero = Math.max(page, 1);
        int taillePage = Math.min(Math.max(taille, 1), 100);
        Page<Affaire> resultat = repository.findAll(
                perimetre.and(Perimetre.filtres(recherche, statut, departement)),
                PageRequest.of(numero - 1, taillePage, TRI));

        Map<String, Long> compteurs = new LinkedHashMap<>();
        compteurs.put("TOUS", repository.count(perimetre));
        for (StatutAffaire s : StatutAffaire.values()) {
            compteurs.put(s.name(), repository.count(perimetre.and(Perimetre.statut(s))));
        }
        return new PageAffaires(
                resultat.getContent().stream().map(AffaireResume::depuis).toList(),
                resultat.getTotalElements(),
                numero,
                taillePage,
                compteurs,
                departementsDe(perimetre));
    }

    /** Les noms des départements des affaires visibles, sans doublon, calculés par la base. */
    private List<String> departementsDe(Specification<Affaire> perimetre) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<String> requete = cb.createQuery(String.class);
        Root<Affaire> racine = requete.from(Affaire.class);
        Join<Affaire, Departement> departement = racine.join("departement");
        requete.select(departement.get("nom"))
                .distinct(true)
                .where(perimetre.toPredicate(racine, requete, cb))
                .orderBy(cb.asc(departement.get("nom")));
        return entityManager.createQuery(requete).getResultList();
    }

    /** La règle de visibilité sous forme de requête, selon le rôle. */
    private Specification<Affaire> perimetre(Compte compte) {
        Departement departement = compte.getEmploye().getDepartement();
        return switch (compte.getRole()) {
            case ADMINISTRATEUR -> Perimetre.toutes();
            case CHEF_COMMISSARIAT -> Perimetre.commissariat(acces.commissariatId(compte.getLogin()), partagees(compte));
            case CHEF_DEPARTEMENT -> departement == null
                    ? Perimetre.aucune()
                    : Perimetre.departement(departement.getId(), partagees(compte));
            case OFFICIER -> Perimetre.officier(compte.getEmploye().getId());
        };
    }

    @Transactional(readOnly = true)
    public AffaireDetail consulter(Long id, String login) {
        Compte compte = acces.compte(login);
        return versDetail(trouver(id, compte), compte);
    }

    public record Suivi(Long officierId, String officier, List<AffaireResume> affaires) {
    }

    /** Le chef suit l'avancement des affaires de chaque officier de son département. */
    @Transactional(readOnly = true)
    public List<Suivi> suivi(String login) {
        Compte compte = acces.compte(login);
        Departement departement = compte.getEmploye().getDepartement();
        if (departement == null) {
            return List.of();
        }
        List<Affaire> affaires = repository.findAll(Perimetre.departement(departement.getId(), Set.of()), TRI);
        return employes.findAllByDepartement_Id(departement.getId()).stream()
                .filter(Officier.class::isInstance)
                .map(o -> new Suivi(o.getId(), o.getPrenom() + " " + o.getNom(), affaires.stream()
                        .filter(a -> estChefDe(a, compte) && a.estConfieeA(o.getId()))
                        .map(AffaireResume::depuis)
                        .toList()))
                .toList();
    }

    /** Le chef crée une affaire « Ouverte » dans son département. Le numéro de PV est donné par le serveur. */
    @Transactional
    public AffaireDetail creer(NouvelleAffaire demande, String login) {
        Compte compte = acces.compte(login);
        Employe chef = compte.getEmploye();
        Departement departement = chef.getDepartement();
        if (departement == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'avez pas de département.");
        }

        String reference = nouvelleReference();
        Affaire affaire = new Affaire();
        affaire.setReference(reference);
        affaire.setDescription(demande.description().trim());
        affaire.setDateCreation(LocalDate.now());
        affaire.setStatut(StatutAffaire.OUVERTE);
        affaire.setCommissariatId(departement.getCommissariatId());
        affaire.setCreateurId(chef.getId());
        affaire.setDepartement(departement);
        try {
            repository.saveAndFlush(affaire);
        } catch (DataIntegrityViolationException e) {
            // Deux chefs ont créé une affaire au même instant : la base refuse le numéro en double.
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce numéro vient d'être pris. Réessayez.");
        }
        audit.enregistrer(ActionAudit.AFFAIRE_CREEE, "Affaire " + reference + " créée");
        return versDetail(affaire, compte);
    }

    /** Le numéro suivant de l'année : « PV-2026-004 » après « PV-2026-003 ». Il repart à 001 chaque année. */
    private String nouvelleReference() {
        int annee = LocalDate.now().getYear();
        int numero = repository.dernierNumero(String.valueOf(annee)) + 1;
        return "PV-%d-%03d".formatted(annee, numero);
    }

    /** Le chef confie une affaire à un officier de son département. */
    @Transactional
    public AffaireDetail affecter(Long id, Long officierId, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = trouverPourLeChef(id, compte);
        Employe officier = employes.findById(officierId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officier introuvable."));

        if (!(officier instanceof Officier)
                || officier.getDepartement() == null
                || !Objects.equals(officier.getDepartement().getId(), affaire.getDepartement().getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Choisissez un officier de votre département.");
        }

        affaire.getOfficiers().add(officier); // @Transactional enregistre ce changement
        audit.enregistrer(ActionAudit.AFFAIRE_AFFECTEE,
                "Affaire " + affaire.getReference() + " confiée à " + officier.getPrenom() + " " + officier.getNom());
        return versDetail(affaire, compte);
    }

    /** Le chef retire un officier d'une affaire. */
    @Transactional
    public AffaireDetail retirer(Long id, Long officierId, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = trouverPourLeChef(id, compte);
        if (affaire.getOfficiers().removeIf(o -> Objects.equals(o.getId(), officierId))) {
            audit.enregistrer(ActionAudit.AFFAIRE_AFFECTEE,
                    "Officier retiré de l'affaire " + affaire.getReference());
        }
        return versDetail(affaire, compte);
    }

    /** L'officier clôture une affaire « En enquête ». */
    @Transactional
    public AffaireDetail cloturer(Long id, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = trouverPourLOfficier(id, compte);
        verifier(affaire::cloturer);
        audit.enregistrer(ActionAudit.AFFAIRE_CLOTUREE, "Affaire " + affaire.getReference() + " clôturée");
        return versDetail(affaire, compte);
    }

    /** L'officier chargé de l'affaire, ou le chef du département, l'archive. Rien n'est supprimé. */
    @Transactional
    public AffaireDetail archiver(Long id, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = trouver(id, compte);
        if (!estTraitant(affaire, compte) && !estChefDe(affaire, compte)) {
            throw refus();
        }
        verifier(affaire::archiver);
        audit.enregistrer(ActionAudit.AFFAIRE_ARCHIVEE, "Affaire " + affaire.getReference() + " archivée");
        return versDetail(affaire, compte);
    }

    /** Pour lier une personne (lot 4) : l'officier chargé de l'affaire ou le chef du département. */
    @Transactional(readOnly = true)
    public void exigerDroitDeLier(Long id, String login) {
        Compte compte = acces.compte(login);
        Affaire affaire = trouver(id, compte);
        if (!estTraitant(affaire, compte) && !estChefDe(affaire, compte)) {
            throw refus();
        }
        verifier(affaire::verifierOuverte);
    }

    /** Une affaire, si la personne a le droit de la voir : 404 si elle n'existe pas, 403 si elle n'est pas à elle. */
    Affaire trouver(Long id, Compte compte) {
        Affaire affaire = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Affaire introuvable."));
        if (!visible(affaire, compte, partagees(compte))) {
            throw refus();
        }
        return affaire;
    }

    /** Une affaire confiée à cet officier. */
    Affaire trouverPourLOfficier(Long id, Compte compte) {
        Affaire affaire = trouver(id, compte);
        if (!estTraitant(affaire, compte)) {
            throw refus();
        }
        return affaire;
    }

    /** Une affaire du département de ce chef, encore modifiable. */
    private Affaire trouverPourLeChef(Long id, Compte compte) {
        Affaire affaire = trouver(id, compte);
        if (!estChefDe(affaire, compte)) {
            throw refus();
        }
        verifier(affaire::verifierOuverte);
        return affaire;
    }

    /** Les règles de statut sont dans Affaire : si l'une d'elles refuse, on répond 409. */
    static void verifier(Runnable regle) {
        try {
            regle.run();
        } catch (IllegalStateException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, e.getMessage());
        }
    }

    private AffaireDetail versDetail(Affaire affaire, Compte compte) {
        Employe createur = employes.findById(affaire.getCreateurId()).orElseThrow();
        Departement departement = affaire.getDepartement();
        boolean chef = estChefDe(affaire, compte);
        boolean traitant = estTraitant(affaire, compte);
        boolean modifiable =
                affaire.getStatut() == StatutAffaire.OUVERTE || affaire.getStatut() == StatutAffaire.EN_ENQUETE;
        return new AffaireDetail(
                affaire.getId(),
                affaire.getReference(),
                affaire.getDescription(),
                affaire.getDateCreation(),
                affaire.getStatut(),
                departement == null ? null : departement.getNom(),
                commissariats.findById(affaire.getCommissariatId()).map(Commissariat::getNom).orElse(null),
                createur.getPrenom() + " " + createur.getNom(),
                affaire.getOfficiers().stream().map(OfficierResume::depuis).toList(),
                implications.trouverPersonnesDe(affaire.getId()).stream()
                        .map(p -> new AffaireDetail.Implique(
                                p.getId(), p.getNom(), p.getRole(), p.getDate(), p.getRemarque()))
                        .toList(),
                chef && modifiable,
                traitant && modifiable,
                (chef || traitant) && affaire.getStatut() == StatutAffaire.CLOTUREE,
                !proprietaire(affaire, compte));
    }

    /**
     * La seule règle qui dit qui voit quoi : le propriétaire de l'affaire, et en lecture seule
     * les commissariats et départements d'une coopération acceptée (F5).
     */
    private boolean visible(Affaire affaire, Compte compte, Set<Long> partagees) {
        return proprietaire(affaire, compte) || partagees.contains(affaire.getId());
    }

    /** Les affaires partagées avec cette personne par une demande de coopération acceptée (F5). */
    private Set<Long> partagees(Compte compte) {
        return switch (compte.getRole()) {
            case CHEF_COMMISSARIAT -> new HashSet<>(cooperations.affairesPartageesAvecCommissariat(
                    acces.commissariatId(compte.getLogin()), StatutDemande.ACCEPTEE));
            case CHEF_DEPARTEMENT -> compte.getEmploye().getDepartement() == null
                    ? Set.of()
                    : new HashSet<>(cooperations.affairesPartageesAvecDepartement(
                            compte.getEmploye().getDepartement().getId(), StatutDemande.ACCEPTEE));
            default -> Set.of();
        };
    }

    /** L'affaire est dans le périmètre normal de la personne (elle peut alors agir selon son rôle). */
    private boolean proprietaire(Affaire affaire, Compte compte) {
        return switch (compte.getRole()) {
            case ADMINISTRATEUR -> true;
            case CHEF_COMMISSARIAT ->
                    Objects.equals(affaire.getCommissariatId(), acces.commissariatId(compte.getLogin()));
            case CHEF_DEPARTEMENT -> estChefDe(affaire, compte);
            case OFFICIER -> estTraitant(affaire, compte);
        };
    }

    private static boolean estChefDe(Affaire affaire, Compte compte) {
        Departement departement = compte.getEmploye().getDepartement();
        return compte.getRole() == RoleCompte.CHEF_DEPARTEMENT
                && departement != null
                && affaire.getDepartement() != null
                && Objects.equals(affaire.getDepartement().getId(), departement.getId());
    }

    private static boolean estTraitant(Affaire affaire, Compte compte) {
        return compte.getRole() == RoleCompte.OFFICIER && affaire.estConfieeA(compte.getEmploye().getId());
    }

    private static ResponseStatusException refus() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'avez pas accès à cette affaire.");
    }
}
