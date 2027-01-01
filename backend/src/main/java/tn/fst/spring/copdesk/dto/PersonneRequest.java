package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Personne;
import java.time.LocalDate;

/** Ce que le formulaire « Personne » envoie pour créer ou modifier une personne. */
public record PersonneRequest(String nom, String prenom, String cin, String telephone, String adresse,
                              String type, LocalDate dateNaissance, String nationalite,
                              String email, String observations, Boolean actif) {

    /** La même demande, avec le CIN, le téléphone, l'adresse et la date de naissance de la base. */
    public PersonneRequest avecDonneesSensiblesDe(Personne p) {
        return new PersonneRequest(nom, prenom, p.getCin(), p.getTelephone(), p.getAdresse(),
                type, p.getDateNaissance(), nationalite, email, observations, actif);
    }
}
