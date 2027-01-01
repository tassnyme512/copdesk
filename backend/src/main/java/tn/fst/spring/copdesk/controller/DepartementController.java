
package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.DesignationChefRequest;
import tn.fst.spring.copdesk.dto.DepartementReponse;
import tn.fst.spring.copdesk.dto.DepartementRequest;
import tn.fst.spring.copdesk.dto.EmployeReponse;
import tn.fst.spring.copdesk.service.IDepartementService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departements")
public class DepartementController {

    private final IDepartementService service;


    public DepartementController(IDepartementService service) {
        this.service = service;
    }

    // GET : afficher tous les départements
    @GetMapping
    public List<DepartementReponse> getAllDepartements() {
        return service.getAllDepartements();
    }

    // GET : consulter un département
    @GetMapping("/{id}")
    public DepartementReponse getDepartementById(@PathVariable Long id) {
        return service.getDepartementById(id);
    }

    /** L'équipe du département de la personne connectée. */
    @GetMapping("/mon-equipe")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public List<EmployeReponse> monEquipe(Authentication connexion) {
        return service.monEquipe(connexion.getName());
    }

    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    @GetMapping("/{id}/officiers")
    public List<EmployeReponse> getOfficiers(@PathVariable Long id) {
        return service.getOfficiers(id);
    }

    // POST : ajouter un département
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @PostMapping
    public ResponseEntity<DepartementReponse> createDepartement(@RequestBody DepartementRequest demande) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createDepartement(demande));
    }

    // PUT : modifier un département
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @PutMapping("/{id}")
    public DepartementReponse updateDepartement(
            @PathVariable Long id,
            @RequestBody DepartementRequest demande) {
        return service.updateDepartement(id, demande);
    }

    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    @PutMapping("/{id}/chef")
    public DepartementReponse designerChef(
            @PathVariable Long id,
            @RequestBody DesignationChefRequest request) {
        return service.designerChef(id, request);
    }

    // DELETE : supprimer un département
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartement(
            @PathVariable Long id) {

        service.deleteDepartement(id);
        return ResponseEntity.noContent().build();
    }

}
