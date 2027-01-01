package com.copdesk.affaires;

import com.copdesk.departements.Departement;
import com.copdesk.employes.Employe;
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

/** Une affaire : une ligne de la table « affaire ». */
@Entity
@Table(name = "affaire")
@Getter
@Setter
public class Affaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    @Column(nullable = false)
    private String description;

    @Column(name = "date_creation", nullable = false)
    private LocalDate dateCreation;

    /** Enregistré en texte (« OUVERTE »), comme dans la table. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutAffaire statut;

    @Column(name = "commissariat_id", nullable = false)
    private Long commissariatId;

    /** Le chef de département qui a créé l'affaire. */
    @Column(name = "createur_id", nullable = false)
    private Long createurId;

    /** Le département qui suit l'affaire, chargé en même temps qu'elle ; peut être vide. */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "departement_id")
    private Departement departement;

    /** Les officiers chargés de l'affaire. */
    @ManyToMany
    @JoinTable(
            name = "affaire_officier",
            joinColumns = @JoinColumn(name = "affaire_id"),
            inverseJoinColumns = @JoinColumn(name = "officier_id"))
    private Set<Employe> officiers = new LinkedHashSet<>();

    public boolean estConfieeA(Long employeId) {
        return officiers.stream().anyMatch(o -> Objects.equals(o.getId(), employeId));
    }

    /** Une affaire clôturée ou archivée ne se modifie plus. */
    public void verifierOuverte() {
        if (statut != StatutAffaire.OUVERTE && statut != StatutAffaire.EN_ENQUETE) {
            throw new IllegalStateException("Cette affaire est clôturée : elle ne peut plus être modifiée.");
        }
    }

    /** La première enquête fait passer l'affaire « En enquête ». */
    public void noterProcedure(TypeProcedure type) {
        verifierOuverte();
        if (type == TypeProcedure.ENQUETE) {
            statut = StatutAffaire.EN_ENQUETE;
        }
    }

    /** On clôture seulement une affaire « En enquête ». */
    public void cloturer() {
        verifierOuverte();
        if (statut != StatutAffaire.EN_ENQUETE) {
            throw new IllegalStateException("Ajoutez un rapport d'enquête avant de clôturer cette affaire.");
        }
        statut = StatutAffaire.CLOTUREE;
    }

    /**
     * Transfert vers un autre commissariat (F5) : l'affaire passe à un département de ce commissariat.
     * Les officiers de l'ancien commissariat ne la traitent plus ; le nouveau chef en affectera d'autres.
     */
    public void transferer(Long nouveauCommissariatId, Departement nouveauDepartement) {
        verifierOuverte();
        commissariatId = nouveauCommissariatId;
        departement = nouveauDepartement;
        officiers.clear();
    }

    public void archiver() {
        if (statut != StatutAffaire.CLOTUREE) {
            throw new IllegalStateException("Seule une affaire clôturée peut être archivée.");
        }
        statut = StatutAffaire.ARCHIVEE;
    }
}
