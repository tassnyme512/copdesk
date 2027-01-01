package tn.fst.spring.copdesk.dto;

/**
 * Un département à créer ou à modifier. Le commissariat n'est lu qu'à la création :
 * un département ne change pas de commissariat.
 */
public record DepartementRequest(String nom, String description, Long commissariatId) {
}
