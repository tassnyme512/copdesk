
package com.copdesk.departements;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DepartementService {

    private final DepartementRepository repository;

    public DepartementService(DepartementRepository repository) {
        this.repository = repository;
    }

    // Afficher tous les départements
    public List<Departement> getAllDepartements() {
        return repository.findAll();
    }

    // Consulter un département
    public Departement getDepartementById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Département introuvable"
                ));
    }

    // Ajouter un département
    public Departement createDepartement(Departement departement) {
        verifierNom(departement.getNom());
        departement.setId(null);
        return repository.save(departement);
    }

    // Modifier un département
    public Departement updateDepartement(
            Long id, Departement nouveauDepartement) {

        Departement departement = getDepartementById(id);

        verifierNom(nouveauDepartement.getNom());

        departement.setNom(nouveauDepartement.getNom());
        departement.setDescription(
                nouveauDepartement.getDescription()
        );

        return repository.save(departement);
    }

    // Supprimer un département
    public void deleteDepartement(Long id) {
        Departement departement = getDepartementById(id);
        repository.delete(departement);
    }

    // Vérifier le nom
    private void verifierNom(String nom) {
        if (nom == null || nom.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le nom du département est obligatoire"
            );
        }
    }
}
