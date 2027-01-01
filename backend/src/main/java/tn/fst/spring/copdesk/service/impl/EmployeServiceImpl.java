
package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.EmployeReponse;
import tn.fst.spring.copdesk.dto.EmployeRequest;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Administrateur;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.ChefDepartement;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.Employe;
import tn.fst.spring.copdesk.entity.Grades;
import tn.fst.spring.copdesk.entity.Officier;
import tn.fst.spring.copdesk.repository.DepartementRepository;
import tn.fst.spring.copdesk.repository.EmployeRepository;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IDepartementService;
import tn.fst.spring.copdesk.service.IEmployeService;
import lombok.RequiredArgsConstructor;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
@Service
@RequiredArgsConstructor
public class EmployeServiceImpl implements IEmployeService {

    private final EmployeRepository employeRepository;
    private final DepartementRepository departementRepository;
    private final IDepartementService departementService;
    private final IAuditService audit;

    @Transactional(readOnly = true)
    @Override
    public List<EmployeReponse> getAllEmployes() {
        return employeRepository.findAll().stream().map(EmployeReponse::depuis).toList();
    }

    @Transactional(readOnly = true)
    @Override
    public EmployeReponse getEmployeById(Long id) {
        return EmployeReponse.depuis(trouver(id));
    }

    private Employe trouver(Long id) {
        return employeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Employé introuvable."));
    }

    @Transactional
    @Override
    public EmployeReponse ajouterEmploye(EmployeRequest request) {
        verifierRequete(request, true);

        if (employeRepository.existsByMatricule(request.matricule().trim())) {
            throw new IllegalStateException("Ce matricule existe déjà.");
        }

        Employe employe = creerEmployeSelonType(request.type());

        remplirInformations(employe, request);

        Employe employeEnregistre = employeRepository.save(employe);
        if (employeEnregistre instanceof ChefDepartement) {
            departementService.designerChef(
                    request.departementId(),
                    employeEnregistre.getId()
            );
        }
        audit.enregistrer(ActionAudit.EMPLOYE_CREE, "Employé " + employeEnregistre.getMatricule() + " créé");
        return EmployeReponse.depuis(employeEnregistre);
    }

    @Transactional
    @Override
    public EmployeReponse modifierEmploye(Long id, EmployeRequest request) {
        verifierRequete(request, false);

        Employe employe = trouver(id);

        if (employeRepository.existsByMatricule(request.matricule().trim())
                && !employe.getMatricule().equals(request.matricule().trim())) {
            throw new IllegalStateException("Ce matricule existe déjà.");
        }

        if (!employe.getClass().getSimpleName()
                .equals(typeVersClasse(request.type()))) {
            throw new IllegalArgumentException("Le type de l'employé ne peut pas être changé.");
        }

        boolean departementChange = !Objects.equals(
                employe.getDepartement() == null
                        ? null
                        : employe.getDepartement().getId(),
                request.departementId());
        if (departementChange) {
            retirerDesignationChef(employe);
        }

        remplirInformations(employe, request);

        audit.enregistrer(ActionAudit.EMPLOYE_MODIFIE, "Employé " + employe.getMatricule() + " modifié");
        return EmployeReponse.depuis(employeRepository.save(employe));
    }

    @Transactional
    @Override
    public void supprimerEmploye(Long id) {
        Employe employe = trouver(id);
        retirerDesignationChef(employe);
        String matricule = employe.getMatricule();
        try {
            employeRepository.delete(employe);
            employeRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new IllegalStateException("Cet employé a un compte ou un historique : désactivez son compte au lieu de le supprimer.", e);
        }
        audit.enregistrer(ActionAudit.EMPLOYE_SUPPRIME, "Employé " + matricule + " supprimé");
    }

    private void retirerDesignationChef(Employe employe) {
        if (!(employe instanceof ChefDepartement chef)) return;
        departementRepository.findByChefDepartement_Id(employe.getId())
                .ifPresent(departement -> {
                    departement.setChefDepartement(null);
                    departementRepository.save(departement);
                    chef.setFonction(null);
                    chef.setDateNomination(null);
                    employeRepository.save(chef);
                });
    }

    private void verifierRequete(EmployeRequest request, boolean creation) {
        if (request == null
                || request.matricule() == null
                || request.matricule().isBlank()
                || request.nom() == null
                || request.nom().isBlank()
                || request.prenom() == null
                || request.prenom().isBlank()
                || request.grade() == null
                || request.grade().isBlank()
                || request.type() == null
                || request.type().isBlank()) {
            throw new IllegalArgumentException("Le matricule, le nom, le prénom et le grade sont obligatoires.");
        }
        if (!Grades.existe(request.grade())) {
            throw new IllegalArgumentException("Grade inconnu : choisissez un grade de la liste.");
        }
        if (creation
                && "CHEF_DEPARTEMENT".equals(request.type())
                && request.departementId() == null) {
            throw new IllegalArgumentException("Un département est obligatoire pour créer un chef de département.");
        }
        typeVersClasse(request.type());
    }

    private Employe creerEmployeSelonType(String type) {
        return switch (type) {
            case "OFFICIER" -> new Officier();
            case "ADMINISTRATEUR" -> new Administrateur();
            case "CHEF_DEPARTEMENT" -> new ChefDepartement();
            case "CHEF_COMMISSARIAT" -> new ChefCommissariat();
            default -> throw new RuntimeException("Type d'employé invalide.");
        };
    }

    private String typeVersClasse(String type) {
        return switch (type) {
            case "OFFICIER" -> "Officier";
            case "ADMINISTRATEUR" -> "Administrateur";
            case "CHEF_DEPARTEMENT" -> "ChefDepartement";
            case "CHEF_COMMISSARIAT" -> "ChefCommissariat";
            default -> throw new IllegalArgumentException("Type d'employé invalide.");
        };
    }

    private void remplirInformations(
            Employe employe,
            EmployeRequest request) {

        employe.setMatricule(request.matricule().trim());
        employe.setNom(request.nom().trim());
        employe.setPrenom(request.prenom().trim());
        employe.setEmail(request.email());
        employe.setTelephone(request.telephone());
        employe.setGrade(request.grade());
        employe.setDateEmbauche(request.dateEmbauche());

        if (employe instanceof Officier officier) {
            officier.setSpecialite(request.specialite());
        } else if (employe instanceof Administrateur administrateur) {
            administrateur.setNiveauAcces(request.niveauAcces());
        }

        if (request.departementId() == null) {
            if (employe.getDepartement() != null) {
                employe.getDepartement().retirerEmploye(employe);
            }
        } else {
            Departement departement = departementRepository
                    .findById(request.departementId())
                    .orElseThrow(() -> new EntityNotFoundException("Département introuvable."));

            departement.ajouterEmploye(employe);
        }
    }
}
