
package com.copdesk.departements;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import com.copdesk.employes.Officier;

@RestController
@RequestMapping("/api/departements")
@CrossOrigin(origins = "http://localhost:3000")
public class DepartementController {

    private final DepartementService service;

    public DepartementController(DepartementService service) {
        this.service = service;
    }

    // GET : afficher tous les départements
    @GetMapping
    public List<Departement> getAllDepartements() {
        return service.getAllDepartements();
    }

    // GET : consulter un département
    @GetMapping("/{id}")
    public Departement getDepartementById(@PathVariable Long id) {
        return service.getDepartementById(id);
    }

    @GetMapping("/{id}/officiers")
    public List<Officier> getOfficiers(@PathVariable Long id) {
        return service.getOfficiers(id);
    }

    // POST : ajouter un département
    @PostMapping
    public ResponseEntity<Departement> createDepartement(
            @RequestBody Departement departement) {

        Departement nouveau =
                service.createDepartement(departement);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(nouveau);
    }

    // PUT : modifier un département
    @PutMapping("/{id}")
    public Departement updateDepartement(
            @PathVariable Long id,
            @RequestBody Departement departement) {

        return service.updateDepartement(id, departement);
    }

    @PutMapping("/{id}/chef")
    public Departement designerChef(
            @PathVariable Long id,
            @RequestBody DesignationChefRequest request) {
        return service.designerChef(id, request);
    }

    // DELETE : supprimer un département
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartement(
            @PathVariable Long id) {

        service.deleteDepartement(id);
        return ResponseEntity.noContent().build();
    }
}
