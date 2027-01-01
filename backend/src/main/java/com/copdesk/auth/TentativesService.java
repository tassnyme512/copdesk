package com.copdesk.auth;

import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.comptes.CompteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * « Compte bloqué après 3 tentatives » : au 3e mauvais mot de passe d'affilée,
 * le compte est désactivé. Seul l'administrateur peut le réactiver (écran Modifier le compte).
 */
@Service
public class TentativesService {

    static final int MAXIMUM = 3;

    private final CompteRepository comptes;
    private final AuditService audit;

    public TentativesService(CompteRepository comptes, AuditService audit) {
        this.comptes = comptes;
        this.audit = audit;
    }

    /** Un mauvais mot de passe pour ce login. Ne fait rien si le login n'existe pas. */
    @Transactional
    public void echec(String login) {
        comptes.findByLogin(login).filter(c -> c.isActif()).ifPresent(compte -> {
            compte.setTentativesEchouees(compte.getTentativesEchouees() + 1);
            if (compte.getTentativesEchouees() >= MAXIMUM) {
                compte.setActif(false);
                audit.enregistrer(ActionAudit.COMPTE_BLOQUE,
                        "Compte « " + login + " » bloqué après " + MAXIMUM + " mauvais mots de passe");
            }
        });
    }

    /** Une connexion réussie remet le compteur à 0. */
    @Transactional
    public void succes(String login) {
        comptes.findByLogin(login).ifPresent(compte -> compte.setTentativesEchouees(0));
    }
}
