package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Departement;

/** Ce que l'API renvoie pour un département : ses champs et les ids de son chef et de son commissariat. */
public record DepartementReponse(Long id, String nom, String description,
                                 Long chefDepartementId, Long commissariatId) {

    /** À appeler dans une transaction. */
    public static DepartementReponse depuis(Departement d) {
        return d == null ? null : new DepartementReponse(
                d.getId(), d.getNom(), d.getDescription(), d.getChefDepartementId(), d.getCommissariatId());
    }
}
