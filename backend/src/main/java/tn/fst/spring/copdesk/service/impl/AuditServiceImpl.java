package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.AuditLigne;
import tn.fst.spring.copdesk.entity.AuditLog;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.repository.AuditLogRepository;
import tn.fst.spring.copdesk.repository.CompteRepository;
import tn.fst.spring.copdesk.service.IAuditService;
import lombok.RequiredArgsConstructor;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Tâche 1.12 : enregistre une action dans le journal, en une ligne.
 *
 * <pre>
 * audit.enregistrer(ActionAudit.COMPTE_CREE, "Compte OFF-002 créé pour Karim Jaziri");
 * </pre>
 *
 * <p>L'auteur (la personne connectée), la date et l'adresse IP sont ajoutés tout seuls.
 * L'appel se fait dans la même transaction que l'action : si l'action échoue, la ligne
 * d'audit est annulée avec elle.
 */
@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements IAuditService {

    private final AuditLogRepository journal;
    private final CompteRepository comptes;

    /** Enregistre l'action faite par la personne connectée. */
    @Transactional
    @Override
    public void enregistrer(String action, String details) {
        AuditLog ligne = new AuditLog();
        ligne.setAction(action);
        ligne.setDetails(details);
        ligne.setDateAction(LocalDateTime.now());
        ligne.setIp(adresseIp());
        String login = loginConnecte();
        if (login != null) {
            comptes.findByLogin(login).map(Compte::getEmploye).ifPresent(ligne::setEmploye);
        }
        journal.save(ligne);
    }

    private static String loginConnecte() {
        Authentication connexion = SecurityContextHolder.getContext().getAuthentication();
        if (connexion == null || !connexion.isAuthenticated()
                || connexion instanceof AnonymousAuthenticationToken) {
            return null;
        }
        return connexion.getName();
    }

    private static String adresseIp() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributs) {
            HttpServletRequest requete = attributs.getRequest();
            return requete.getRemoteAddr();
        }
        return null;
    }

    private static final int TAILLE_MAX = 200;

    /** Une page du journal, les actions les plus récentes en premier. */
    @Transactional(readOnly = true)
    @Override
    public PageAudit journal(int page, int taille) {
        int tailleSure = Math.min(Math.max(taille, 1), TAILLE_MAX);
        Page<AuditLog> resultat = journal.findAllByOrderByDateActionDescIdDesc(PageRequest.of(Math.max(page, 0), tailleSure));
        return new PageAudit(resultat.getContent().stream().map(AuditLigne::depuis).toList(), resultat.getTotalElements());
    }

}
