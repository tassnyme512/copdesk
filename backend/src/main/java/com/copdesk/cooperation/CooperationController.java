package com.copdesk.cooperation;

import com.copdesk.cooperation.dto.Choix;
import com.copdesk.cooperation.dto.DemandeResume;
import com.copdesk.cooperation.dto.DepartementsRequest;
import com.copdesk.cooperation.dto.NouvelleDemandeRequest;
import com.copdesk.cooperation.dto.ReponseRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Coopération entre commissariats, réservée au chef de commissariat.
 *
 * <p>Le commissariat n'est jamais envoyé par le navigateur : le service le retrouve à partir du login connecté.
 */
@RestController
@RequestMapping("/api/cooperations")
@PreAuthorize("hasRole('CHEF_COMMISSARIAT')")
public class CooperationController {

    private final CooperationService service;

    public CooperationController(CooperationService service) {
        this.service = service;
    }

    @GetMapping
    public List<DemandeResume> lister(Authentication connexion) {
        return service.lister(connexion.getName());
    }

    @GetMapping("/commissariats")
    public List<Choix> commissariats(Authentication connexion) {
        return service.autresCommissariats(connexion.getName());
    }

    @GetMapping("/affaires")
    public List<Choix> affaires(Authentication connexion) {
        return service.affaires(connexion.getName());
    }

    @GetMapping("/departements")
    public List<Choix> departements(Authentication connexion) {
        return service.departements(connexion.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DemandeResume envoyer(
            Authentication connexion, @Valid @RequestBody NouvelleDemandeRequest requete) {
        return service.envoyer(connexion.getName(), requete);
    }

    @PutMapping("/{id}/reponse")
    public DemandeResume repondre(
            @PathVariable Long id, Authentication connexion, @Valid @RequestBody ReponseRequest reponse) {
        return service.repondre(connexion.getName(), id, reponse);
    }

    @PutMapping("/{id}/departements")
    public DemandeResume choisirDepartements(
            @PathVariable Long id,
            Authentication connexion,
            @Valid @RequestBody DepartementsRequest requete) {
        return service.choisirDepartements(connexion.getName(), id, requete.departementIds());
    }
}
