package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.repository.CompteRepository;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.ITentativesService;
import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * « Compte bloqué après 3 tentatives » : au 3e mauvais mot de passe d'affilée,
 * le compte est désactivé. Seul l'administrateur peut le réactiver (écran Modifier le compte).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TentativesServiceImpl implements ITentativesService {

    static final int MAXIMUM = 3;

    private final CompteRepository comptes;
    private final IAuditService audit;

    /** Un mauvais mot de passe pour ce login. Ne fait rien si le login n'existe pas. */
    @Transactional
    @Override
    public void echec(String login) {
        comptes.findByLogin(login).filter(c -> c.isActif()).ifPresent(compte -> {
            compte.setTentativesEchouees(compte.getTentativesEchouees() + 1);
            if (compte.getTentativesEchouees() >= MAXIMUM) {
                compte.setActif(false);
                log.warn("Compte « {} » bloqué après {} mauvais mots de passe", login, MAXIMUM);
                audit.enregistrer(ActionAudit.COMPTE_BLOQUE,
                        "Compte « " + login + " » bloqué après " + MAXIMUM + " mauvais mots de passe");
            }
        });
    }

    /** Une connexion réussie remet le compteur à 0. */
    @Transactional
    @Override
    public void succes(String login) {
        comptes.findByLogin(login).ifPresent(compte -> compte.setTentativesEchouees(0));
    }
}
