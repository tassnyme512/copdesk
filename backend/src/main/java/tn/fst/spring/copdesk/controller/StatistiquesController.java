package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.service.IStatistiquesService;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/statistiques")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public class StatistiquesController {

    private final IStatistiquesService service;

    public StatistiquesController(IStatistiquesService service) {
        this.service = service;
    }

    @GetMapping
    public IStatistiquesService.Statistiques consulter() {
        return service.consulter();
    }
}
