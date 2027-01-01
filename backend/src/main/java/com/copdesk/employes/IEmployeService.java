package com.copdesk.employes;

import java.util.List;

/** Le personnel : administrateurs, chefs et officiers. Implémenté par EmployeServiceImpl. */
public interface IEmployeService {

    List<Employe> getAllEmployes();

    Employe getEmployeById(Long id);

    Employe ajouterEmploye(EmployeRequest request);

    Employe modifierEmploye(Long id, EmployeRequest request);

    void supprimerEmploye(Long id);
}
