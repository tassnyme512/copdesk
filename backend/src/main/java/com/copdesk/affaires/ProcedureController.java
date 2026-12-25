package com.copdesk.affaires;

import com.copdesk.affaires.dto.NouvelleProcedure;
import com.copdesk.affaires.dto.PersonneAffaire;
import com.copdesk.affaires.dto.ProcedureResume;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/affaires/{affaireId}/procedures")
public class ProcedureController {

    private final ProcedureService service;

    public ProcedureController(ProcedureService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProcedureResume> historique(@PathVariable Long affaireId) {
        return service.historique(affaireId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('OFFICIER')")
    public ProcedureResume enregistrer(
            @PathVariable Long affaireId, @Valid @RequestBody NouvelleProcedure demande) {
        return service.enregistrer(affaireId, demande);
    }

    /** Le choix de la personne dans le formulaire. */
    @GetMapping("/personnes")
    @PreAuthorize("hasRole('OFFICIER')")
    public List<PersonneAffaire> personnes(@PathVariable Long affaireId) {
        return service.personnes(affaireId);
    }
}
