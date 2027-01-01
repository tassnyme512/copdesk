package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.DesignationChefRequest;
import tn.fst.spring.copdesk.dto.DepartementReponse;
import tn.fst.spring.copdesk.dto.DepartementRequest;
import tn.fst.spring.copdesk.dto.EmployeReponse;
import java.util.List;

/** Les départements d'un commissariat et leur chef. Implémenté par DepartementServiceImpl. */
public interface IDepartementService {

    List<DepartementReponse> getAllDepartements();

    DepartementReponse getDepartementById(Long id);

    DepartementReponse createDepartement(DepartementRequest request);

    DepartementReponse updateDepartement(Long id, DepartementRequest request);

    DepartementReponse designerChef(Long departementId, DesignationChefRequest request);

    DepartementReponse designerChef(Long departementId, Long employeId);

    void deleteDepartement(Long id);

    List<EmployeReponse> getOfficiers(Long departementId);

    /** Les officiers du département de la personne connectée (vide si elle n'en a pas). */
    List<EmployeReponse> monEquipe(String login);
}
