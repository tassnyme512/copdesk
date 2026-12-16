package com.copdesk.common;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Route de test : permet de vérifier que le serveur répond. */
@RestController
public class SanteController {

    @GetMapping("/api/sante")
    public Map<String, String> sante() {
        return Map.of("statut", "OK");
    }
}
