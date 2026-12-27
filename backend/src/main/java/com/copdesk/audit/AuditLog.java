package com.copdesk.audit;

import com.copdesk.employes.Employe;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

/**
 * Une ligne du journal d'audit (table audit_log, créée par V6) :
 * qui a fait quoi, quand, et depuis quelle adresse IP.
 */
@Entity
@Table(name = "audit_log")
@Getter
@Setter
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Le code de l'action, par exemple « COMPTE_CREE » (voir ActionAudit). */
    @Column(nullable = false, length = 100)
    private String action;

    @Column(name = "date_action", nullable = false)
    private LocalDateTime dateAction;

    /** Une phrase lisible, par exemple « Compte OFF-002 créé pour Karim Jaziri ». */
    @Column(length = 1000)
    private String details;

    @Column(length = 45)
    private String ip;

    /** L'auteur. Vide pour une connexion refusée (personne n'est connecté). */
    @ManyToOne
    @JoinColumn(name = "employe_id")
    private Employe employe;
}
