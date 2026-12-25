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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Coopération entre commissariats, réservée au chef de commissariat.
 *
 * <p>{@code commissariatId} = le commissariat de l'utilisateur. Il disparaîtra quand la connexion (1.6)
 * permettra de le lire dans le compte connecté.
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
    public List<DemandeResume> lister(@RequestParam Long commissariatId) {
        return service.lister(commissariatId);
    }

    @GetMapping("/commissariats")
    public List<Choix> commissariats() {
        return service.commissariats();
    }

    @GetMapping("/affaires")
    public List<Choix> affaires(@RequestParam Long commissariatId) {
        return service.affairesDuCommissariat(commissariatId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DemandeResume envoyer(
            @RequestParam Long commissariatId, @Valid @RequestBody NouvelleDemandeRequest requete) {
        return service.envoyer(commissariatId, requete);
    }

    @PutMapping("/{id}/reponse")
    public DemandeResume repondre(
            @PathVariable Long id, @RequestParam Long commissariatId, @Valid @RequestBody ReponseRequest reponse) {
        return service.repondre(commissariatId, id, reponse);
    }

    @PutMapping("/{id}/departements")
    public DemandeResume choisirDepartements(
            @PathVariable Long id,
            @RequestParam Long commissariatId,
            @Valid @RequestBody DepartementsRequest requete) {
        return service.choisirDepartements(commissariatId, id, requete.departementIds());
    }
}
