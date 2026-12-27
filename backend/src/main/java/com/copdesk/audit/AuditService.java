package com.copdesk.audit;

import com.copdesk.comptes.Compte;
import com.copdesk.comptes.CompteRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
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
public class AuditService {

    private final AuditLogRepository journal;
    private final CompteRepository comptes;

    public AuditService(AuditLogRepository journal, CompteRepository comptes) {
        this.journal = journal;
        this.comptes = comptes;
    }

    /** Enregistre l'action faite par la personne connectée. */
    @Transactional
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
}
