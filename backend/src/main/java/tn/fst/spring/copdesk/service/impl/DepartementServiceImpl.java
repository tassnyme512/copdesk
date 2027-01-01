
package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.DepartementReponse;
import tn.fst.spring.copdesk.dto.DepartementRequest;
import tn.fst.spring.copdesk.dto.DesignationChefRequest;
import tn.fst.spring.copdesk.dto.EmployeReponse;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.ChefDepartement;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.Employe;
import tn.fst.spring.copdesk.entity.Officier;
import tn.fst.spring.copdesk.repository.CommissariatRepository;
import tn.fst.spring.copdesk.repository.DepartementRepository;
import tn.fst.spring.copdesk.repository.EmployeRepository;
import tn.fst.spring.copdesk.repository.Nomination;
import tn.fst.spring.copdesk.security.Acces;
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
    private final Acces acces;

    // Afficher tous les départements
    @Transactional(readOnly = true)
    @Override
    public List<DepartementReponse> getAllDepartements() {
        return repository.findAll().stream().map(DepartementReponse::depuis).toList();
    }

    // Consulter un département
    @Transactional(readOnly = true)
    @Override
    public DepartementReponse getDepartementById(Long id) {
        return DepartementReponse.depuis(trouver(id));
    }

    private Departement trouver(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Département introuvable"));
    }

    // Ajouter un département dans le commissariat choisi par l'administrateur
    @Transactional
    @Override
    public DepartementReponse createDepartement(DepartementRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Les informations du département sont obligatoires.");
        }
        verifierNom(request.nom());
        Departement nouveauDepartement = new Departement();
        nouveauDepartement.setNom(request.nom().trim());
        nouveauDepartement.setDescription(request.description());
        Long commissariatId = request.commissariatId();
        if (commissariatId == null) {
            throw new IllegalArgumentException("Choisissez le commissariat du département.");
        }
        nouveauDepartement.setCommissariat(
                commissariatRepository.findById(commissariatId)
                        .orElseThrow(() -> new IllegalArgumentException("Commissariat introuvable."))
        );
        return DepartementReponse.depuis(repository.save(nouveauDepartement));
    }

    // Modifier un département (nom et description)
    @Transactional
    @Override
    public DepartementReponse updateDepartement(Long id, DepartementRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Les informations du département sont obligatoires.");
        }
        Departement departement = trouver(id);
        verifierNom(request.nom());
        departement.setNom(request.nom().trim());
        departement.setDescription(request.description());
        return DepartementReponse.depuis(repository.save(departement));
    }

    @Transactional
    @Override
    public DepartementReponse designerChef(
            Long departementId,
            DesignationChefRequest request) {
        if (request == null || request.employeId() == null) {
            throw new IllegalArgumentException("L'identifiant de l'employé est obligatoire.");
        }

        return designerChef(departementId, request.employeId());
    }

    @Transactional
    @Override
    public DepartementReponse designerChef(Long departementId, Long employeId) {
        return DepartementReponse.depuis(nommerChef(departementId, employeId));
    }

    private Departement nommerChef(Long departementId, Long employeId) {
        Departement departement = trouver(departementId);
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
        departement = trouver(departementId);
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
        Departement departement = trouver(id);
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
    public List<EmployeReponse> getOfficiers(Long departementId) {
        trouver(departementId);
        return employeRepository.findAllByDepartement_Id(departementId).stream()
                .filter(Officier.class::isInstance)
                .map(EmployeReponse::depuis)
                .toList();
    }

    @Transactional(readOnly = true)
    @Override
    public List<EmployeReponse> monEquipe(String login) {
        Departement departement = acces.compte(login).getEmploye().getDepartement();
        return departement == null ? List.of() : getOfficiers(departement.getId());
    }

    // Vérifier le nom
    private void verifierNom(String nom) {
        if (nom == null || nom.isBlank()) {
            throw new IllegalArgumentException("Le nom du département est obligatoire");
        }
    }
}
