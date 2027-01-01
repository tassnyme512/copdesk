package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.entity.Implication;
import java.util.List;

/** Les liens entre une affaire et une personne (suspect, témoin…). Implémenté par ImplicationServiceImpl. */
public interface IImplicationService {

    /** L'officier chargé de l'affaire, ou son chef, lie une personne à une affaire encore ouverte. */
    Long lierPour(Long affaireId, Long personneId, String role, String remarque, String login);

    /** Les affaires d'une personne, limitées à celles que la personne connectée a le droit de voir. */
    List<AffaireLiee> affairesVisibles(Long personneId, String login);

    Implication lier(Long affaireId, Long personneId, String role, String remarque);

    List<AffaireLiee> affairesDe(Long personneId);

    record AffaireLiee(String reference, String description, String statut, String role) {
    }
}
