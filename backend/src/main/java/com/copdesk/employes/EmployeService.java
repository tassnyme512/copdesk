
package com.copdesk.employes;

import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import org.springframework.dao.DataIntegrityViolationException;

import com.copdesk.departements.Departement;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.departements.DepartementService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;
@Service
public class EmployeService {

    private final EmployeRepository employeRepository;
    private final DepartementRepository departementRepository;
    private final DepartementService departementService;
    private final AuditService audit;

    public EmployeService(
            EmployeRepository employeRepository,
            DepartementRepository departementRepository,
            DepartementService departementService,
            AuditService audit) {
        this.audit = audit;
        this.employeRepository = employeRepository;
        this.departementRepository = departementRepository;
        this.departementService = departementService;
    }

    public List<Employe> getAllEmployes() {
        return employeRepository.findAll();
    }

    public Employe getEmployeById(Long id) {
        return employeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employé introuvable."
                ));
    }

    @Transactional
    public Employe ajouterEmploye(EmployeRequest request) {
        verifierRequete(request, true);

        if (employeRepository.existsByMatricule(request.matricule().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce matricule existe déjà."
            );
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
        return employeEnregistre;
    }

    @Transactional
    public Employe modifierEmploye(Long id, EmployeRequest request) {
        verifierRequete(request, false);

        Employe employe = getEmployeById(id);

        if (employeRepository.existsByMatricule(request.matricule().trim())
                && !employe.getMatricule().equals(request.matricule().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce matricule existe déjà."
            );
        }

        if (!employe.getClass().getSimpleName()
                .equals(typeVersClasse(request.type()))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le type de l'employé ne peut pas être changé."
            );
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
        return employeRepository.save(employe);
    }

    @Transactional
    public void supprimerEmploye(Long id) {
        Employe employe = getEmployeById(id);
        retirerDesignationChef(employe);
        String matricule = employe.getMatricule();
        try {
            employeRepository.delete(employe);
            employeRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cet employé a un compte ou un historique : désactivez son compte au lieu de le supprimer.", e);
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
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le matricule, le nom, le prénom et le grade sont obligatoires."
            );
        }
        if (!Grades.existe(request.grade())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Grade inconnu : choisissez un grade de la liste."
            );
        }
        if (creation
                && "CHEF_DEPARTEMENT".equals(request.type())
                && request.departementId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Un département est obligatoire pour créer un chef de département."
            );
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
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Type d'employé invalide."
            );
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
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Département introuvable."
                    ));

            departement.ajouterEmploye(employe);
        }
    }
}
