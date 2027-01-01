package tn.fst.spring.copdesk.service;

import java.util.Map;

/** Les chiffres du tableau de bord de l'administrateur. Implémenté par StatistiquesServiceImpl. */
public interface IStatistiquesService {

    Statistiques consulter();

    record Statistiques(Map<String, Long> totaux, Map<String, Long> parStatut, Map<String, Long> parDepartement) {
    }
}
