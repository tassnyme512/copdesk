package tn.fst.spring.copdesk.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Objects;
import java.util.Set;
import lombok.Getter;
import lombok.Setter;

/** Une demande de coopération entre deux commissariats : une ligne de « demande_cooperation ». */
@Entity
@Table(name = "demande_cooperation")
@Getter
@Setter
public class DemandeCooperation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "date_demande", nullable = false)
    private LocalDate dateDemande;

    @Column(name = "date_reponse")
    private LocalDate dateReponse;

    @Column(nullable = false, length = 1000)
    private String motif;

    @Column(name = "motif_refus", length = 1000)
    private String motifRefus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutDemande statut = StatutDemande.EN_ATTENTE;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "commissariat_emetteur_id", nullable = false)
    private Commissariat commissariatEmetteur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "commissariat_destinataire_id", nullable = false)
    private Commissariat commissariatDestinataire;

    /** L'employé qui a envoyé la demande. */
    /** Le chef de commissariat qui a envoyé la demande (association « initie » du diagramme). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "initiateur_id", nullable = false)
    private ChefCommissariat initiateur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "affaire_id", nullable = false)
    private Affaire affaire;

    /** Tâche 5.10 : départements du commissariat destinataire choisis après l'acceptation. */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "demande_departement",
            joinColumns = @JoinColumn(name = "demande_id"),
            inverseJoinColumns = @JoinColumn(name = "departement_id"))
    private Set<Departement> departements = new LinkedHashSet<>();

    /** Référence affichée, par exemple « COOP-2026-0007 » : la table n'a pas de colonne pour cela. */
    public String getReference() {
        int annee = dateDemande == null ? LocalDate.now().getYear() : dateDemande.getYear();
        return "COOP-%d-%04d".formatted(annee, id == null ? 0 : id);
    }

    public boolean estEnvoyeePar(Long commissariatId) {
        return Objects.equals(commissariatEmetteur.getId(), commissariatId);
    }

    public boolean estRecuePar(Long commissariatId) {
        return Objects.equals(commissariatDestinataire.getId(), commissariatId);
    }

    /** Tâche 5.9 : seul le destinataire répond, et une seule fois. */
    public void accepter(Long commissariatId, LocalDate date) {
        verifierReponsePossible(commissariatId);
        statut = StatutDemande.ACCEPTEE;
        dateReponse = date;
    }

    /** Tâche 5.9 : un refus doit être expliqué. */
    public void refuser(Long commissariatId, String motif, LocalDate date) {
        if (motif == null || motif.isBlank()) {
            throw new IllegalArgumentException("Un refus doit être expliqué.");
        }
        verifierReponsePossible(commissariatId);
        statut = StatutDemande.REFUSEE;
        motifRefus = motif.trim();
        dateReponse = date;
    }

    /** Tâche 5.10 : après l'acceptation, le destinataire choisit un ou plusieurs de ses départements. */
    public void choisirDepartements(Long commissariatId, Set<Departement> choisis) {
        if (!estRecuePar(commissariatId)) {
            throw new IllegalStateException("Seul le commissariat qui a reçu la demande choisit les départements.");
        }
        if (statut != StatutDemande.ACCEPTEE) {
            throw new IllegalStateException("La demande doit d'abord être acceptée.");
        }
        if (choisis == null || choisis.isEmpty()) {
            throw new IllegalArgumentException("Choisissez au moins un département.");
        }
        for (Departement departement : choisis) {
            if (!Objects.equals(departement.getCommissariatId(), commissariatId)) {
                throw new IllegalArgumentException("Le département « " + departement.getNom()
                        + " » n'appartient pas à votre commissariat.");
            }
        }
        departements.clear();
        departements.addAll(choisis);
    }

    /** L'affaire est déjà passée au commissariat destinataire. */
    public boolean estTransferee() {
        return Objects.equals(affaire.getCommissariatId(), commissariatDestinataire.getId());
    }

    /**
     * Transfert (F5) : après l'acceptation, l'émetteur confie l'affaire à un des départements
     * choisis par le destinataire (tâche 5.10).
     */
    public void transfererAffaire(Long commissariatId, Departement departement) {
        if (!estEnvoyeePar(commissariatId)) {
            throw new IllegalStateException("Seul le commissariat qui a envoyé la demande peut transférer l'affaire.");
        }
        if (statut != StatutDemande.ACCEPTEE) {
            throw new IllegalStateException("La demande doit d'abord être acceptée.");
        }
        if (estTransferee()) {
            throw new IllegalStateException("Cette affaire a déjà été transférée.");
        }
        if (departements.isEmpty()) {
            throw new IllegalStateException("Le commissariat partenaire doit d'abord choisir ses départements.");
        }
        if (departement == null || departements.stream().noneMatch(d -> Objects.equals(d.getId(), departement.getId()))) {
            throw new IllegalArgumentException("Choisissez un des départements impliqués.");
        }
        affaire.transferer(commissariatDestinataire, departement);
    }

    private void verifierReponsePossible(Long commissariatId) {
        if (!estRecuePar(commissariatId)) {
            throw new IllegalStateException("Seul le commissariat qui a reçu la demande peut y répondre.");
        }
        if (statut != StatutDemande.EN_ATTENTE) {
            throw new IllegalStateException("Cette demande a déjà reçu une réponse.");
        }
    }
}
