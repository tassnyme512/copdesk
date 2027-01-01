
package com.copdesk.departements;

import com.copdesk.employes.Employe;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.ChefCommissariat;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.employes.Officier;
import com.copdesk.commissariats.CommissariatRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DepartementService {

    private final DepartementRepository repository;
    private final EmployeRepository employeRepository;
    private final CommissariatRepository commissariatRepository;

    private final Nomination nomination;

    public DepartementService(
            Nomination nomination,
            DepartementRepository repository,
            EmployeRepository employeRepository,
            CommissariatRepository commissariatRepository) {
        this.nomination = nomination;
        this.repository = repository;
        this.employeRepository = employeRepository;
        this.commissariatRepository = commissariatRepository;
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

    // Ajouter un département dans le commissariat choisi par l'administrateur
    public Departement createDepartement(Departement departement, Long commissariatId) {
        if (departement == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Les informations du département sont obligatoires."
            );
        }
        verifierNom(departement.getNom());
        Departement nouveauDepartement = new Departement();
        nouveauDepartement.setNom(departement.getNom().trim());
        nouveauDepartement.setDescription(departement.getDescription());
        if (commissariatId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Choisissez le commissariat du département."
            );
        }
        nouveauDepartement.setCommissariat(
                commissariatRepository.findById(commissariatId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Commissariat introuvable."
                        ))
        );
        return repository.save(nouveauDepartement);
    }

    // Modifier un département
    public Departement updateDepartement(
            Long id, Departement nouveauDepartement) {

        if (nouveauDepartement == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Les informations du département sont obligatoires."
            );
        }
        Departement departement = getDepartementById(id);

        verifierNom(nouveauDepartement.getNom());

        departement.setNom(nouveauDepartement.getNom().trim());
        departement.setDescription(
                nouveauDepartement.getDescription()
        );

        return repository.save(departement);
    }

    @Transactional
    public Departement designerChef(
            Long departementId,
            DesignationChefRequest request) {
        if (request == null || request.employeId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "L'identifiant de l'employé est obligatoire."
            );
        }

        return designerChef(departementId, request.employeId());
    }

    @Transactional
    public Departement designerChef(Long departementId, Long employeId) {
        Departement departement = getDepartementById(departementId);
        Employe employe = employeRepository.findById(employeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employé introuvable."
                ));

        if (!(employe instanceof Officier) && !(employe instanceof ChefDepartement)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Seul un officier du département peut être désigné chef."
            );
        }
        if (employe.getDepartement() == null
                || !employe.getDepartement().getId().equals(departementId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le chef doit appartenir au département sélectionné."
            );
        }

        repository.findByChefDepartement_Id(employe.getId())
                .filter(autreDepartement ->
                        !autreDepartement.getId().equals(departementId))
                .ifPresent(autreDepartement -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Cet employé dirige déjà un autre département."
                    );
                });

        Long ancienChefId = departement.getChefDepartementId();
        if (employeId.equals(ancienChefId)) {
            return departement;
        }
        nomination.preparer(departementId, ancienChefId, employeId);
        // Le contexte JPA a été vidé : on relit les deux objets avec leur nouveau type.
        departement = getDepartementById(departementId);
        ChefDepartement nouveauChef = (ChefDepartement) employeRepository.findById(employeId).orElseThrow();
        ChefCommissariat.designerChefDepartement(departement, nouveauChef);
        try {
            employeRepository.save(nouveauChef);
            return repository.saveAndFlush(departement);
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cet employé dirige déjà un autre département.",
                    exception
            );
        }
    }

    // Supprimer un département
    @Transactional
    public void deleteDepartement(Long id) {
        Departement departement = getDepartementById(id);
        List<Employe> membres = employeRepository.findAllByDepartement_Id(id);
        membres.forEach(departement::retirerEmploye);
        employeRepository.saveAll(membres);
        if (departement.getChefDepartement() != null) {
            departement.getChefDepartement().setFonction(null);
            departement.getChefDepartement().setDateNomination(null);
        }
        departement.setChefDepartement(null);
        try {
            repository.delete(departement);
            repository.flush();
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Impossible de supprimer ce département à cause de données liées.",
                    exception
            );
        }
    }

    @Transactional(readOnly = true)
    public List<Officier> getOfficiers(Long departementId) {
        getDepartementById(departementId);
        return employeRepository.findAllByDepartement_Id(departementId).stream()
                .filter(Officier.class::isInstance)
                .map(Officier.class::cast)
                .toList();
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
