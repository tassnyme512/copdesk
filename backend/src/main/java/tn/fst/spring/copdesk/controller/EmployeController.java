
package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.EmployeReponse;
import tn.fst.spring.copdesk.dto.EmployeRequest;
import tn.fst.spring.copdesk.service.IEmployeService;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/employes")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public class EmployeController {

    private final IEmployeService employeService;

    public EmployeController(IEmployeService employeService) {
        this.employeService = employeService;
    }

    // GET : afficher tous les employés
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    @GetMapping
    public List<EmployeReponse> getAllEmployes() {
        return employeService.getAllEmployes();
    }

    // GET : afficher un employé par ID
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    @GetMapping("/{id}")
    public EmployeReponse getEmployeById(@PathVariable Long id) {
        return employeService.getEmployeById(id);
    }

    // POST : ajouter un employé
    @PostMapping
    public ResponseEntity<EmployeReponse> ajouterEmploye(
            @RequestBody EmployeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(employeService.ajouterEmploye(request));
    }

    // PUT : modifier un employé
    @PutMapping("/{id}")
    public EmployeReponse modifierEmploye(
            @PathVariable Long id,
            @RequestBody EmployeRequest request) {
        return employeService.modifierEmploye(id, request);
    }

    // DELETE : supprimer un employé
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerEmploye(@PathVariable Long id) {
        employeService.supprimerEmploye(id);
        return ResponseEntity.noContent().build();
    }
}
