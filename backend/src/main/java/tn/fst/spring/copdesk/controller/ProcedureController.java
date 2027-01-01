package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.NouvelleProcedure;
import tn.fst.spring.copdesk.dto.ProcedureResume;
import tn.fst.spring.copdesk.service.IProcedureService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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

    private final IProcedureService service;

    public ProcedureController(IProcedureService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProcedureResume> historique(@PathVariable Long affaireId, Authentication connexion) {
        return service.historique(affaireId, connexion.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('OFFICIER')")
    public ProcedureResume enregistrer(
            @PathVariable Long affaireId,
            @Valid @RequestBody NouvelleProcedure demande,
            Authentication connexion) {
        return service.enregistrer(affaireId, demande, connexion.getName());
    }
}
