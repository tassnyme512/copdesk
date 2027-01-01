package tn.fst.spring.copdesk.controller;

import tn.fst.spring.copdesk.dto.Choix;
import tn.fst.spring.copdesk.dto.DemandeResume;
import tn.fst.spring.copdesk.dto.DepartementsRequest;
import tn.fst.spring.copdesk.dto.NouvelleDemandeRequest;
import tn.fst.spring.copdesk.dto.ReponseRequest;
import tn.fst.spring.copdesk.dto.TransfertRequest;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.ICooperationService;
import org.springframework.security.core.Authentication;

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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Coopération entre commissariats, réservée au chef de commissariat. Son commissariat est lu dans son compte. */
@RestController
@RequestMapping("/api/cooperations")
@PreAuthorize("hasRole('CHEF_COMMISSARIAT')")
public class CooperationController {

    private final ICooperationService service;

    private final Acces acces;

    public CooperationController(ICooperationService service, Acces acces) {
        this.acces = acces;
        this.service = service;
    }

    @GetMapping
    public List<DemandeResume> lister(Authentication connexion) {
        return service.lister(moi(connexion));
    }

    /** Les départements de mon commissariat, proposés après une acceptation. */
    @GetMapping("/departements")
    public List<Choix> departements(Authentication connexion) {
        return service.departementsDuCommissariat(moi(connexion));
    }

    @GetMapping("/commissariats")
    public List<Choix> commissariats(Authentication connexion) {
        Long mien = moi(connexion);
        return service.commissariats().stream().filter(x -> !x.id().equals(mien)).toList();
    }

    @GetMapping("/affaires")
    public List<Choix> affaires(Authentication connexion) {
        return service.affairesDuCommissariat(moi(connexion));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DemandeResume envoyer(
            Authentication connexion, @Valid @RequestBody NouvelleDemandeRequest requete) {
        return service.envoyer(moi(connexion), requete);
    }

    @PutMapping("/{id}/reponse")
    public DemandeResume repondre(
            @PathVariable Long id, Authentication connexion, @Valid @RequestBody ReponseRequest reponse) {
        return service.repondre(moi(connexion), id, reponse);
    }

    @PutMapping("/{id}/departements")
    public DemandeResume choisirDepartements(
            @PathVariable Long id,
            Authentication connexion,
            @Valid @RequestBody DepartementsRequest requete) {
        return service.choisirDepartements(moi(connexion), id, requete.departementIds());
    }

    /** F5 : transférer l'affaire au commissariat qui a accepté la demande. */
    @PostMapping("/{id}/transfert")
    public DemandeResume transferer(
            @PathVariable Long id, Authentication connexion, @Valid @RequestBody TransfertRequest requete) {
        return service.transferer(moi(connexion), id, requete.departementId());
    }

    private Long moi(Authentication connexion) {
        return acces.commissariatId(connexion.getName());
    }
}
