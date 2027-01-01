package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.AffaireDetail;
import tn.fst.spring.copdesk.dto.AffaireResume;
import tn.fst.spring.copdesk.dto.NouvelleAffaire;
import tn.fst.spring.copdesk.dto.PageAffaires;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.StatutAffaire;
import java.util.List;

/** Les affaires et leur cycle de vie (ouverte, en enquête, clôturée, archivée). Implémenté par AffaireServiceImpl. */
public interface IAffaireService {

    /** Les affaires que la personne connectée a le droit de voir : la base fait le tri (voir Perimetre). */
    List<AffaireResume> lister(String login);

    /** Une page de la liste des affaires, filtrée et paginée par la base. */
    PageAffaires page(String login, int page, int taille, String recherche, StatutAffaire statut, String departement);

    AffaireDetail consulter(Long id, String login);

    /** Le chef suit l'avancement des affaires de chaque officier de son département. */
    List<Suivi> suivi(String login);

    /** Le chef crée une affaire « Ouverte » dans son département. Le numéro de PV est donné par le serveur. */
    AffaireDetail creer(NouvelleAffaire demande, String login);

    /** Le chef confie une affaire à un officier de son département. */
    AffaireDetail affecter(Long id, Long officierId, String login);

    /** Le chef retire un officier d'une affaire. */
    AffaireDetail retirer(Long id, Long officierId, String login);

    /** L'officier clôture une affaire « En enquête ». */
    AffaireDetail cloturer(Long id, String login);

    /** L'officier chargé de l'affaire, ou le chef du département, l'archive. Rien n'est supprimé. */
    AffaireDetail archiver(Long id, String login);

    /** Pour lier une personne (lot 4) : l'officier chargé de l'affaire ou le chef du département. */
    void exigerDroitDeLier(Long id, String login);

    /** Une affaire, si la personne a le droit de la voir : 404 si elle n'existe pas, 403 si elle n'est pas à elle. */
    Affaire trouver(Long id, Compte compte);

    /** Une affaire confiée à cet officier. */
    Affaire trouverPourLOfficier(Long id, Compte compte);

    record Suivi(Long officierId, String officier, List<AffaireResume> affaires) {
    }
}
