package com.copdesk.departements;

import com.copdesk.employes.Officier;
import java.util.List;

/** Les départements d'un commissariat et leur chef. Implémenté par DepartementServiceImpl. */
public interface IDepartementService {

    List<Departement> getAllDepartements();

    Departement getDepartementById(Long id);

    Departement createDepartement(Departement departement, Long commissariatId);

    Departement updateDepartement(Long id, Departement nouveauDepartement);

    Departement designerChef(Long departementId, DesignationChefRequest request);

    Departement designerChef(Long departementId, Long employeId);

    void deleteDepartement(Long id);

    List<Officier> getOfficiers(Long departementId);
}
