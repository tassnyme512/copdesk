
package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.DesignationChefRequest;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.ChefDepartement;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.Employe;
import tn.fst.spring.copdesk.entity.Officier;
import tn.fst.spring.copdesk.repository.CommissariatRepository;
import tn.fst.spring.copdesk.repository.DepartementRepository;
import tn.fst.spring.copdesk.repository.EmployeRepository;
import tn.fst.spring.copdesk.repository.Nomination;
import tn.fst.spring.copdesk.service.IDepartementService;
import lombok.RequiredArgsConstructor;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DepartementServiceImpl implements IDepartementService {

    private final Nomination nomination;
    private final DepartementRepository repository;
    private final EmployeRepository employeRepository;
    private final CommissariatRepository commissariatRepository;

    // Afficher tous les départements
    @Override
    public List<Departement> getAllDepartements() {
        return repository.findAll();
    }

    // Consulter un département
    @Override
    public Departement getDepartementById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Département introuvable"));
    }

    // Ajouter un département dans le commissariat choisi par l'administrateur
    @Override
    public Departement createDepartement(Departement departement, Long commissariatId) {
        if (departement == null) {
            throw new IllegalArgumentException("Les informations du département sont obligatoires.");
        }
        verifierNom(departement.getNom());
        Departement nouveauDepartement = new Departement();
        nouveauDepartement.setNom(departement.getNom().trim());
        nouveauDepartement.setDescription(departement.getDescription());
        if (commissariatId == null) {
            throw new IllegalArgumentException("Choisissez le commissariat du département.");
        }
        nouveauDepartement.setCommissariat(
                commissariatRepository.findById(commissariatId)
                        .orElseThrow(() -> new IllegalArgumentException("Commissariat introuvable."))
        );
        return repository.save(nouveauDepartement);
    }

    // Modifier un département
    @Override
    public Departement updateDepartement(
            Long id, Departement nouveauDepartement) {

        if (nouveauDepartement == null) {
            throw new IllegalArgumentException("Les informations du département sont obligatoires.");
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
    @Override
    public Departement designerChef(
            Long departementId,
            DesignationChefRequest request) {
        if (request == null || request.employeId() == null) {
            throw new IllegalArgumentException("L'identifiant de l'employé est obligatoire.");
        }

        return designerChef(departementId, request.employeId());
    }

    @Transactional
    @Override
    public Departement designerChef(Long departementId, Long employeId) {
        Departement departement = getDepartementById(departementId);
        Employe employe = employeRepository.findById(employeId)
                .orElseThrow(() -> new EntityNotFoundException("Employé introuvable."));

        if (!(employe instanceof Officier) && !(employe instanceof ChefDepartement)) {
            throw new IllegalArgumentException("Seul un officier du département peut être désigné chef.");
        }
        if (employe.getDepartement() == null
                || !employe.getDepartement().getId().equals(departementId)) {
            throw new IllegalArgumentException("Le chef doit appartenir au département sélectionné.");
        }

        repository.findByChefDepartement_Id(employe.getId())
                .filter(autreDepartement ->
                        !autreDepartement.getId().equals(departementId))
                .ifPresent(autreDepartement -> {
                    throw new IllegalStateException("Cet employé dirige déjà un autre département.");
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
            throw new IllegalStateException("Cet employé dirige déjà un autre département.",
                    exception);
        }
    }

    // Supprimer un département
    @Transactional
    @Override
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
            throw new IllegalStateException("Impossible de supprimer ce département à cause de données liées.",
                    exception);
        }
    }

    @Transactional(readOnly = true)
    @Override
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
            throw new IllegalArgumentException("Le nom du département est obligatoire");
        }
    }
}
