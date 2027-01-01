package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.EmployeReponse;
import tn.fst.spring.copdesk.dto.EmployeRequest;
import java.util.List;

/** Le personnel : administrateurs, chefs et officiers. Implémenté par EmployeServiceImpl. */
public interface IEmployeService {

    List<EmployeReponse> getAllEmployes();

    EmployeReponse getEmployeById(Long id);

    EmployeReponse ajouterEmploye(EmployeRequest request);

    EmployeReponse modifierEmploye(Long id, EmployeRequest request);

    void supprimerEmploye(Long id);
}
