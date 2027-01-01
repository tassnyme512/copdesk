package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.AuditLigne;
import java.util.List;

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
public interface IAuditService {

    /** Enregistre l'action faite par la personne connectée. */
    void enregistrer(String action, String details);

    /** Une page du journal, les actions les plus récentes en premier. */
    PageAudit journal(int page, int taille);

    /** Les lignes de la page demandée, et le nombre total de lignes du journal. */
    record PageAudit(List<AuditLigne> lignes, long total) {
    }
}
