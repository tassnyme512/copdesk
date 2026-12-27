package com.copdesk.personnes;

import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
public class ImplicationService {


    private static final List<String> ROLES = List.of(
            "SUSPECT", "CRIMINEL", "TEMOIN", "PLAIGNANT", "VICTIME", "AVOCAT");

    private final ImplicationRepository implications;
    private final PersonneRepository personnes;

    public ImplicationService(ImplicationRepository implications, PersonneRepository personnes) {
        this.implications = implications;
        this.personnes = personnes;
    }

    public record AffaireLiee(String reference, String description, String statut, String role) {
    }

    public Implication lier(Long affaireId, Long personneId, String role, String remarque) {
        if (role == null || !ROLES.contains(role)) {
            throw new IllegalArgumentException("Rôle inconnu : " + role);
        }
        if (!personnes.existsById(personneId)) {
            throw new IllegalArgumentException("Personne introuvable");
        }
        if (implications.existsByAffaireIdAndPersonneId(affaireId, personneId)) {
            throw new IllegalStateException("Cette personne est déjà liée à cette affaire");
        }
        try {
            return implications.save(new Implication(affaireId, personneId, role, texte(remarque)));
        } catch (DataIntegrityViolationException e) {
            // Affaire inexistante : la clé étrangère de la base refuse l'insertion
            throw new IllegalArgumentException("Affaire introuvable");
        }
    }

    public List<AffaireLiee> affairesDe(Long personneId) {
        return implications.trouverAffairesDe(personneId).stream()
                .map(l -> new AffaireLiee(l.getReference(), l.getDescription(), l.getStatut(), l.getRole()))
                .toList();
    }

    private static String texte(String valeur) {
        return valeur == null || valeur.isBlank() ? null : valeur.trim();
    }
}