package com.copdesk.personnes;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class PersonneService {

    private final PersonneRepository repository;

    public PersonneService(PersonneRepository repository) {
        this.repository = repository;
    }

    public List<Personne> lister() {
        return repository.findAll();
    }

    /** Sans terme, renvoie toutes les personnes. Sinon, cherche dans le nom ou le prénom. */
    public List<Personne> rechercher(String terme) {
        if (terme == null || terme.isBlank()) {
            return repository.findAll();
        }
        String motif = terme.trim();
        return repository.findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(motif, motif);
    }

    public Optional<Personne> trouver(Long id) {
        return repository.findById(id);
    }

    /** Vrai si ce CIN appartient déjà à une autre personne. Un CIN vide n'est jamais en double. */
    public boolean cinDejaUtilise(String cin, Long idExclu) {
        String valeur = texte(cin);
        if (valeur == null) {
            return false;
        }
        return idExclu == null
                ? repository.existsByCin(valeur)
                : repository.existsByCinAndIdNot(valeur, idExclu);
    }

    public Personne creer(String nom, String prenom, String cin, String telephone, String adresse) {
        return repository.save(new Personne(
                nom.trim(), prenom.trim(), texte(cin), texte(telephone), texte(adresse)));
    }

    public Optional<Personne> modifier(Long id, String nom, String prenom, String cin,
                                       String telephone, String adresse) {
        return repository.findById(id).map(personne -> {
            personne.modifier(nom.trim(), prenom.trim(), texte(cin), texte(telephone), texte(adresse));
            return repository.save(personne);
        });
    }

    public Optional<Personne> completer(Long id, LocalDate naissance, String nationalite,
                                        String email, String observations, boolean actif) {
        return repository.findById(id).map(personne -> {
            personne.completer(naissance, texte(nationalite), texte(email), texte(observations), actif);
            return repository.save(personne);
        });
    }

    /** Supprime les espaces. Renvoie null si le texte est vide : la base attend NULL. */
    private static String texte(String valeur) {
        if (valeur == null || valeur.isBlank()) {
            return null;
        }
        return valeur.trim();
    }
}