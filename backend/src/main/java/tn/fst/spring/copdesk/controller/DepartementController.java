
package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.DesignationChefRequest;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.Officier;
import tn.fst.spring.copdesk.security.Acces;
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

    private final Acces acces;

    public DepartementController(IDepartementService service, Acces acces) {
        this.acces = acces;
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

    /** L'équipe du département de la personne connectée. */
    @GetMapping("/mon-equipe")
    @PreAuthorize("hasRole('CHEF_DEPARTEMENT')")
    public List<Officier> monEquipe(Authentication connexion) {
        var departement = acces.compte(connexion.getName()).getEmploye().getDepartement();
        return departement == null ? List.of() : service.getOfficiers(departement.getId());
    }

    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    @GetMapping("/{id}/officiers")
    public List<Officier> getOfficiers(@PathVariable Long id) {
        return service.getOfficiers(id);
    }

    // POST : ajouter un département
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @PostMapping
    public ResponseEntity<Departement> createDepartement(
            @RequestBody NouveauDepartement demande) {

        Departement departement = new Departement();
        departement.setNom(demande.nom());
        departement.setDescription(demande.description());
        Departement nouveau =
                service.createDepartement(departement, demande.commissariatId());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(nouveau);
    }

    // PUT : modifier un département
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @PutMapping("/{id}")
    public Departement updateDepartement(
            @PathVariable Long id,
            @RequestBody Departement departement) {

        return service.updateDepartement(id, departement);
    }

    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    @PutMapping("/{id}/chef")
    public Departement designerChef(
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

    /** Un nouveau département : son nom, sa description et le commissariat auquel il appartient. */
    public record NouveauDepartement(String nom, String description, Long commissariatId) {
    }
}
