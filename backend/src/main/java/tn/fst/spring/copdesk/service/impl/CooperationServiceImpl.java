package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.Choix;
import tn.fst.spring.copdesk.dto.DemandeResume;
import tn.fst.spring.copdesk.dto.NouvelleDemandeRequest;
import tn.fst.spring.copdesk.dto.ReponseRequest;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.Commissariat;
import tn.fst.spring.copdesk.entity.DemandeCooperation;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.StatutDemande;
import tn.fst.spring.copdesk.repository.AffaireRepository;
import tn.fst.spring.copdesk.repository.CommissariatRepository;
import tn.fst.spring.copdesk.repository.DemandeCooperationRepository;
import tn.fst.spring.copdesk.repository.DepartementRepository;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.ICooperationService;
import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import jakarta.persistence.EntityNotFoundException;

import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Demandes de coopération (tâches 5.7 à 5.10).
 *
 * <p>{@code commissariatId} = le commissariat du chef connecté, lu dans son compte par le contrôleur.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CooperationServiceImpl implements ICooperationService {

    private final DemandeCooperationRepository repository;
    private final CommissariatRepository commissariats;
    private final AffaireRepository affaires;
    private final DepartementRepository departements;
    private final IAuditService audit;

    /** 5.7 : les demandes envoyées et reçues par un commissariat. */
    @Transactional(readOnly = true)
    @Override
    public List<DemandeResume> lister(Long commissariatId) {
        trouverCommissariat(commissariatId);
        return repository.trouverPourCommissariat(commissariatId).stream()
                .map(d -> DemandeResume.depuis(d, commissariatId))
                .toList();
    }

    @Transactional(readOnly = true)
    @Override
    public List<Choix> commissariats() {
        return commissariats.findAll(Sort.by("nom")).stream()
                .map(c -> new Choix(c.getId(), c.getNom()))
                .toList();
    }

    @Transactional(readOnly = true)
    @Override
    public List<Choix> affairesDuCommissariat(Long commissariatId) {
        trouverCommissariat(commissariatId);
        return repository.affairesDuCommissariat(commissariatId).stream()
                .map(a -> new Choix(a.getId(), a.getReference()))
                .toList();
    }

    @Transactional(readOnly = true)
    @Override
    public List<Choix> departementsDuCommissariat(Long commissariatId) {
        return departements.findAll(Sort.by("nom")).stream()
                .filter(d -> Objects.equals(d.getCommissariatId(), commissariatId))
                .map(d -> new Choix(d.getId(), d.getNom()))
                .toList();
    }

    /** 5.8 : la demande part avec le statut « En attente ». */
    @Transactional
    @Override
    public DemandeResume envoyer(Long commissariatId, NouvelleDemandeRequest requete) {
        Commissariat emetteur = trouverCommissariat(commissariatId);
        if (Objects.equals(requete.commissariatDestinataireId(), commissariatId)) {
            throw new IllegalArgumentException("Un commissariat ne peut pas s'envoyer une demande.");
        }
        Commissariat destinataire = commissariats.findById(requete.commissariatDestinataireId())
                .orElseThrow(() -> new IllegalArgumentException("Commissariat destinataire introuvable."));
        Affaire affaire = affaires.findById(requete.affaireId())
                .filter(a -> Objects.equals(a.getCommissariatId(), commissariatId))
                .orElseThrow(() -> new IllegalArgumentException("Cette affaire n'appartient pas à votre commissariat."));
        ChefCommissariat initiateur = emetteur.getChef();
        if (initiateur == null) {
            throw new IllegalStateException("Ce commissariat n'a pas de chef pour signer la demande.");
        }

        DemandeCooperation demande = new DemandeCooperation();
        demande.setDateDemande(LocalDate.now());
        demande.setMotif(requete.motif().trim());
        demande.setStatut(StatutDemande.EN_ATTENTE);
        demande.setCommissariatEmetteur(emetteur);
        demande.setCommissariatDestinataire(destinataire);
        demande.setAffaire(affaire);
        demande.setInitiateur(initiateur);
        DemandeCooperation enregistree = repository.save(demande);
        audit.enregistrer(ActionAudit.DEMANDE_ENVOYEE, "Demande " + enregistree.getReference() + " envoyée au " + destinataire.getNom());
        return DemandeResume.depuis(enregistree, commissariatId);
    }

    /** 5.9 : accepter, ou refuser avec un motif. */
    @Transactional
    @Override
    public DemandeResume repondre(Long commissariatId, Long demandeId, ReponseRequest reponse) {
        DemandeCooperation demande = trouverDemande(demandeId);
        // Les règles sont dans DemandeCooperation : IllegalStateException ou IllegalArgumentException (voir GestionErreurs)
        if (reponse.accepter()) {
            demande.accepter(commissariatId, LocalDate.now());
        } else {
            demande.refuser(commissariatId, reponse.motifRefus(), LocalDate.now());
        }
        audit.enregistrer(
                reponse.accepter() ? ActionAudit.DEMANDE_ACCEPTEE : ActionAudit.DEMANDE_REFUSEE,
                "Demande " + demande.getReference() + " du " + demande.getCommissariatEmetteur().getNom());
        return DemandeResume.depuis(demande, commissariatId);
    }

    /** 5.10 : les départements impliqués, après l'acceptation. */
    @Transactional
    @Override
    public DemandeResume choisirDepartements(Long commissariatId, Long demandeId, List<Long> departementIds) {
        DemandeCooperation demande = trouverDemande(demandeId);
        Set<Departement> choisis = new LinkedHashSet<>(departements.findAllById(departementIds));
        if (choisis.size() != new LinkedHashSet<>(departementIds).size()) {
            throw new IllegalArgumentException("Un des départements choisis n'existe pas.");
        }
        demande.choisirDepartements(commissariatId, choisis);
        audit.enregistrer(ActionAudit.DEPARTEMENTS_CHOISIS, "Demande " + demande.getReference() + " : "
                + choisis.stream().map(Departement::getNom).collect(Collectors.joining(", ")));
        return DemandeResume.depuis(demande, commissariatId);
    }

    /** F5 : l'émetteur transfère l'affaire au commissariat qui a accepté la demande. */
    @Transactional
    @Override
    public DemandeResume transferer(Long commissariatId, Long demandeId, Long departementId) {
        DemandeCooperation demande = trouverDemande(demandeId);
        Departement departement = departements.findById(departementId)
                .orElseThrow(() -> new IllegalArgumentException("Département introuvable."));
        demande.transfererAffaire(commissariatId, departement);
        log.info("Affaire {} transférée au commissariat {} (département {})",
                demande.getAffaire().getReference(), demande.getCommissariatDestinataire().getId(), departement.getId());
        audit.enregistrer(ActionAudit.AFFAIRE_TRANSFEREE, "Affaire " + demande.getAffaire().getReference()
                + " transférée au " + demande.getCommissariatDestinataire().getNom() + " (" + departement.getNom() + ")");
        return DemandeResume.depuis(demande, commissariatId);
    }

    private Commissariat trouverCommissariat(Long commissariatId) {
        return commissariats.findById(commissariatId)
                .orElseThrow(() -> new EntityNotFoundException("Commissariat introuvable."));
    }

    private DemandeCooperation trouverDemande(Long demandeId) {
        return repository.findById(demandeId)
                .orElseThrow(() -> new EntityNotFoundException("Demande introuvable."));
    }

}
