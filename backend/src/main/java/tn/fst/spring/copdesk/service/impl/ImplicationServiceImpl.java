package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.Implication;
import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.entity.TypePersonne;
import tn.fst.spring.copdesk.repository.AffaireRepository;
import tn.fst.spring.copdesk.repository.ImplicationRepository;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.service.IAffaireService;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IImplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ImplicationServiceImpl implements IImplicationService {


    private final ImplicationRepository implications;
    private final PersonneRepository personnes;
    private final IAffaireService affaires;
    private final IAuditService audit;
    private final AffaireRepository affaireRepository;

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
        Personne personne = personnes.findById(personneId)
                .orElseThrow(() -> new IllegalArgumentException("Personne introuvable"));
        Affaire affaire = affaireRepository.findById(affaireId)
                .orElseThrow(() -> new IllegalArgumentException("Affaire introuvable"));
        if (implications.existsByAffaire_IdAndPersonne_Id(affaireId, personneId)) {
            throw new IllegalStateException("Cette personne est déjà liée à cette affaire");
        }
        return implications.save(new Implication(affaire, personne, typeRole, texte(remarque)));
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
