package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.Choix;
import tn.fst.spring.copdesk.entity.Commissariat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

/** La fiche du commissariat de la personne connectée, et la liste des commissariats. */
public interface ICommissariatService {

    Fiche lire(String login);

    Fiche modifier(String login, Fiche demande);

    /** Tous les commissariats, pour choisir celui d'un nouveau département. */
    List<Choix> tous();

    record Fiche(@NotBlank @Size(max = 150) String nom, @Size(max = 255) String adresse,
            @Size(max = 30) String telephone) {

        public static Fiche depuis(Commissariat c) {
            return new Fiche(c.getNom(), c.getAdresse(), c.getTelephone());
        }
    }

    record Choix(Long id, String nom) {
    }
}
