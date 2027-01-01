package com.copdesk.commissariats;

import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.auth.Acces;
import com.copdesk.comptes.RoleCompte;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** La fiche du commissariat de la personne connectée. */
@RestController
@RequestMapping("/api/commissariat")
public class CommissariatController {

    private final CommissariatRepository repository;
    private final Acces acces;
    private final AuditService audit;

    public CommissariatController(CommissariatRepository repository, Acces acces, AuditService audit) {
        this.repository = repository;
        this.acces = acces;
        this.audit = audit;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Fiche lire(Authentication connexion) {
        return Fiche.depuis(leSien(connexion.getName()));
    }

    /** Tous les commissariats, pour choisir celui d'un nouveau département. */
    @GetMapping("/tous")
    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public List<Choix> tous() {
        return repository.findAll(Sort.by("nom")).stream().map(c -> new Choix(c.getId(), c.getNom())).toList();
    }

    public record Choix(Long id, String nom) {
    }

    @PutMapping
    @Transactional
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'CHEF_COMMISSARIAT')")
    public Fiche modifier(@Valid @RequestBody Fiche demande, Authentication connexion) {
        Commissariat c = leSien(connexion.getName());
        c.setNom(demande.nom().trim());
        c.setAdresse(demande.adresse());
        c.setTelephone(demande.telephone());
        audit.enregistrer(ActionAudit.COMMISSARIAT_MODIFIE, "Commissariat " + c.getNom() + " modifié");
        return Fiche.depuis(c);
    }

    /** L'administrateur n'a pas forcément de département : il gère le premier commissariat. */
    private Commissariat leSien(String login) {
        Long id = acces.compte(login).getRole() == RoleCompte.ADMINISTRATEUR
                ? repository.findFirstByOrderByIdAsc().orElseThrow().getId()
                : acces.commissariatId(login);
        return repository.findById(id).orElseThrow();
    }

    public record Fiche(@NotBlank @Size(max = 150) String nom, @Size(max = 255) String adresse,
            @Size(max = 30) String telephone) {

        static Fiche depuis(Commissariat c) {
            return new Fiche(c.getNom(), c.getAdresse(), c.getTelephone());
        }
    }
}
