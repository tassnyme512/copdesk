package com.copdesk.commissariats;

import lombok.RequiredArgsConstructor;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.IAuditService;
import com.copdesk.auth.Acces;
import com.copdesk.comptes.RoleCompte;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** La fiche du commissariat de la personne connectée, et la liste des commissariats. */
@Service
@RequiredArgsConstructor
public class CommissariatServiceImpl implements ICommissariatService {

    private final CommissariatRepository repository;
    private final Acces acces;
    private final IAuditService audit;

    @Transactional(readOnly = true)
    @Override
    public Fiche lire(String login) {
        return Fiche.depuis(leSien(login));
    }

    @Transactional
    @Override
    public Fiche modifier(String login, Fiche demande) {
        Commissariat c = leSien(login);
        c.setNom(demande.nom().trim());
        c.setAdresse(demande.adresse());
        c.setTelephone(demande.telephone());
        audit.enregistrer(ActionAudit.COMMISSARIAT_MODIFIE, "Commissariat " + c.getNom() + " modifié");
        return Fiche.depuis(c);
    }

    /** Tous les commissariats, pour choisir celui d'un nouveau département. */
    @Transactional(readOnly = true)
    @Override
    public List<Choix> tous() {
        return repository.findAll(Sort.by("nom")).stream().map(c -> new Choix(c.getId(), c.getNom())).toList();
    }

    /** L'administrateur n'a pas forcément de département : il gère le premier commissariat. */
    private Commissariat leSien(String login) {
        Long id = acces.compte(login).getRole() == RoleCompte.ADMINISTRATEUR
                ? repository.findFirstByOrderByIdAsc()
                        .orElseThrow(() -> new EntityNotFoundException("Aucun commissariat."))
                        .getId()
                : acces.commissariatId(login);
        return repository.findById(id).orElseThrow(() -> new EntityNotFoundException("Commissariat introuvable."));
    }

}
