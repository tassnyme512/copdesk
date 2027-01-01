package com.copdesk.personnes;

import lombok.RequiredArgsConstructor;
import com.copdesk.affaires.IAffaireService;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.IAuditService;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ImplicationServiceImpl implements IImplicationService {


    private final ImplicationRepository implications;
    private final PersonneRepository personnes;
    private final IAffaireService affaires;
    private final IAuditService audit;

    /** L'officier chargé de l'affaire, ou son chef, lie une personne à une affaire encore ouverte. */
    @Transactional
    @Override
    public Long lierPour(Long affaireId, Long personneId, String role, String remarque, String login) {
        affaires.exigerDroitDeLier(affaireId, login);
        Implication lien = lier(affaireId, personneId, role, remarque);
        audit.enregistrer(ActionAudit.PERSONNE_LIEE, "Personne " + personneId + " liée à l'affaire " + affaireId);
        return lien.getId();
    }

    /** Les affaires d'une personne, limitées à celles que la personne connectée a le droit de voir. */
    @Transactional(readOnly = true)
    @Override
    public List<AffaireLiee> affairesVisibles(Long personneId, String login) {
        var visibles = affaires.lister(login).stream().map(a -> a.reference()).toList();
        return affairesDe(personneId).stream().filter(a -> visibles.contains(a.reference())).toList();
    }

    @Override
    public Implication lier(Long affaireId, Long personneId, String role, String remarque) {
        TypePersonne typeRole = roleDe(role);
        if (!personnes.existsById(personneId)) {
            throw new IllegalArgumentException("Personne introuvable");
        }
        if (implications.existsByAffaireIdAndPersonneId(affaireId, personneId)) {
            throw new IllegalStateException("Cette personne est déjà liée à cette affaire");
        }
        try {
            return implications.save(new Implication(affaireId, personneId, typeRole, texte(remarque)));
        } catch (DataIntegrityViolationException e) {
            // Affaire inexistante : la clé étrangère de la base refuse l'insertion
            throw new IllegalArgumentException("Affaire introuvable");
        }
    }

    @Override
    public List<AffaireLiee> affairesDe(Long personneId) {
        return implications.trouverAffairesDe(personneId).stream()
                .map(l -> new AffaireLiee(l.getReference(), l.getDescription(), l.getStatut(), l.getRole()))
                .toList();
    }

    private static String texte(String valeur) {
        return valeur == null || valeur.isBlank() ? null : valeur.trim();
    }

    /** « SUSPECT » → TypePersonne.SUSPECT ; un rôle inconnu ou absent est refusé (400). */
    private static TypePersonne roleDe(String role) {
        try {
            return TypePersonne.valueOf(role);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new IllegalArgumentException("Rôle inconnu : " + role);
        }
    }
}
