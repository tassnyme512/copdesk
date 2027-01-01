package tn.fst.spring.copdesk.dto;

import java.util.List;
import java.util.Map;

/**
 * Une page de la liste des affaires, calculée par la base.
 *
 * @param total nombre d'affaires qui correspondent aux filtres (toutes pages)
 * @param compteurs nombre d'affaires visibles par statut, et « TOUS », sans les filtres : pour les puces
 * @param departements noms des départements présents dans les affaires visibles : pour le filtre
 */
public record PageAffaires(
        List<AffaireResume> affaires,
        long total,
        int page,
        int taille,
        Map<String, Long> compteurs,
        List<String> departements) {
}
