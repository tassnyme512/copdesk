package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/affaires")
public class AffaireController {

    private final AffaireService service;

    public AffaireController(AffaireService service) {
        this.service = service;
    }

    @GetMapping
    public List<AffaireResume> lister() {
        return service.lister();
    }

    @GetMapping("/{id}")
    public AffaireDetail consulter(@PathVariable Long id) {
        return service.consulter(id);
    }
}
