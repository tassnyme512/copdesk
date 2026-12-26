package com.copdesk.cooperation;

import com.copdesk.affaires.Affaire;
import com.copdesk.affaires.AffaireRepository;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.commissariats.Commissariat;
import com.copdesk.commissariats.CommissariatRepository;
import com.copdesk.comptes.CompteRepository;
import com.copdesk.cooperation.dto.Choix;
import com.copdesk.cooperation.dto.DemandeResume;
import com.copdesk.cooperation.dto.NouvelleDemandeRequest;
import com.copdesk.cooperation.dto.ReponseRequest;
import com.copdesk.departements.Departement;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.employes.Employe;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Demandes de coopération (tâches 5.7 à 5.10).
 *
 * <p>Chaque méthode reçoit le login de la personne connectée. Elle n'agit que pour le commissariat
 * dont cette personne est le chef.
 */
@Service
public class CooperationService {

    private final DemandeCooperationRepository repository;
    private final CommissariatRepository commissariats;
    private final AffaireRepository affaires;
    private final DepartementRepository departements;
    private final CompteRepository comptes;
    private final AuditService audit;

    public CooperationService(
            DemandeCooperationRepository repository,
            CommissariatRepository commissariats,
            AffaireRepository affaires,
            DepartementRepository departements,
            CompteRepository comptes,
            AuditService audit) {
        this.repository = repository;
        this.commissariats = commissariats;
        this.affaires = affaires;
        this.departements = departements;
        this.comptes = comptes;
        this.audit = audit;
    }

    /** 5.7 : les demandes envoyées et reçues par son commissariat. */
    @Transactional(readOnly = true)
    public List<DemandeResume> lister(String login) {
        Long commissariatId = commissariatDuChef(login);
        return repository.trouverPourCommissariat(commissariatId).stream()
                .map(d -> DemandeResume.depuis(d, commissariatId))
                .toList();
    }

    /** Les commissariats à qui il peut écrire : tous, sauf le sien. */
    @Transactional(readOnly = true)
    public List<Choix> autresCommissariats(String login) {
        Long commissariatId = commissariatDuChef(login);
        return commissariats.findAll(Sort.by("nom")).stream()
                .filter(c -> !Objects.equals(c.getId(), commissariatId))
                .map(c -> new Choix(c.getId(), c.getNom()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Choix> affaires(String login) {
        return repository.affairesDuCommissariat(commissariatDuChef(login)).stream()
                .map(a -> new Choix(a.getId(), a.getReference()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Choix> departements(String login) {
        Long commissariatId = commissariatDuChef(login);
        return departements.findAll(Sort.by("nom")).stream()
                .filter(d -> Objects.equals(d.getCommissariatId(), commissariatId))
                .map(d -> new Choix(d.getId(), d.getNom()))
                .toList();
    }

    /** 5.8 : la demande part avec le statut « En attente ». */
    @Transactional
    public DemandeResume envoyer(String login, NouvelleDemandeRequest requete) {
        Employe chef = employeConnecte(login);
        Long commissariatId = commissariatDuChef(login);
        Commissariat emetteur = commissariats.findById(commissariatId).orElseThrow();
        if (Objects.equals(requete.commissariatDestinataireId(), commissariatId)) {
            throw erreur(HttpStatus.BAD_REQUEST, "Un commissariat ne peut pas s'envoyer une demande.");
        }
        Commissariat destinataire = commissariats.findById(requete.commissariatDestinataireId())
                .orElseThrow(() -> erreur(HttpStatus.BAD_REQUEST, "Commissariat destinataire introuvable."));
        Affaire affaire = affaires.findById(requete.affaireId())
                .filter(a -> Objects.equals(a.getCommissariatId(), commissariatId))
                .orElseThrow(() -> erreur(HttpStatus.BAD_REQUEST, "Cette affaire n'appartient pas à votre commissariat."));

        DemandeCooperation demande = new DemandeCooperation();
        demande.setDateDemande(LocalDate.now());
        demande.setMotif(requete.motif().trim());
        demande.setStatut(StatutDemande.EN_ATTENTE);
        demande.setCommissariatEmetteur(emetteur);
        demande.setCommissariatDestinataire(destinataire);
        demande.setAffaire(affaire);
        demande.setInitiateurId(chef.getId());
        DemandeCooperation enregistree = repository.save(demande);
        audit.enregistrer(ActionAudit.DEMANDE_ENVOYEE,
                "Demande " + enregistree.getReference() + " envoyée au " + destinataire.getNom());
        return DemandeResume.depuis(enregistree, commissariatId);
    }

    /** 5.9 : accepter, ou refuser avec un motif. */
    @Transactional
    public DemandeResume repondre(String login, Long demandeId, ReponseRequest reponse) {
        Long commissariatId = commissariatDuChef(login);
        DemandeCooperation demande = trouverDemande(demandeId);
        appliquer(() -> {
            if (reponse.accepter()) {
                demande.accepter(commissariatId, LocalDate.now());
            } else {
                demande.refuser(commissariatId, reponse.motifRefus(), LocalDate.now());
            }
        });
        audit.enregistrer(
                reponse.accepter() ? ActionAudit.DEMANDE_ACCEPTEE : ActionAudit.DEMANDE_REFUSEE,
                "Demande " + demande.getReference() + " du " + demande.getCommissariatEmetteur().getNom());
        return DemandeResume.depuis(demande, commissariatId);
    }

    /** 5.10 : les départements impliqués, après l'acceptation. */
    @Transactional
    public DemandeResume choisirDepartements(String login, Long demandeId, List<Long> departementIds) {
        Long commissariatId = commissariatDuChef(login);
        DemandeCooperation demande = trouverDemande(demandeId);
        Set<Departement> choisis = new LinkedHashSet<>(departements.findAllById(departementIds));
        if (choisis.size() != new LinkedHashSet<>(departementIds).size()) {
            throw erreur(HttpStatus.BAD_REQUEST, "Un des départements choisis n'existe pas.");
        }
        appliquer(() -> {
            demande.choisirDepartements(commissariatId, choisis);
        });
        audit.enregistrer(ActionAudit.DEPARTEMENTS_CHOISIS, "Demande " + demande.getReference() + " : "
                + choisis.stream().map(Departement::getNom).sorted().collect(Collectors.joining(", ")));
        return DemandeResume.depuis(demande, commissariatId);
    }

    private Employe employeConnecte(String login) {
        return comptes.findByLogin(login)
                .orElseThrow(() -> erreur(HttpStatus.FORBIDDEN, "Compte introuvable."))
                .getEmploye();
    }

    /** Le commissariat dont la personne connectée est le chef. */
    private Long commissariatDuChef(String login) {
        return repository.commissariatDuChef(employeConnecte(login).getId())
                .orElseThrow(() -> erreur(HttpStatus.FORBIDDEN, "Vous n'êtes chef d'aucun commissariat."));
    }

    private DemandeCooperation trouverDemande(Long demandeId) {
        return repository.findById(demandeId)
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Demande introuvable."));
    }

    /** Traduit les règles de DemandeCooperation en réponses HTTP : 400 donnée invalide, 409 action interdite. */
    private static void appliquer(Runnable regle) {
        try {
            regle.run();
        } catch (IllegalArgumentException e) {
            throw erreur(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (IllegalStateException e) {
            throw erreur(HttpStatus.CONFLICT, e.getMessage());
        }
    }

    private static ResponseStatusException erreur(HttpStatus statut, String message) {
        return new ResponseStatusException(statut, message);
    }
}
