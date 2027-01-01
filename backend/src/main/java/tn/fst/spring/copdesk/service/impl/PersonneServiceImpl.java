package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.PersonneRequest;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IPersonneService;
import lombok.RequiredArgsConstructor;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PersonneServiceImpl implements IPersonneService {

    private final PersonneRepository repository;
    private final Acces acces;
    private final IAuditService audit;

    /** Recherche, avec les données sensibles cachées si le grade ne suffit pas (voir Grades). */
    @Transactional(readOnly = true)
    @Override
    public List<Personne> rechercherPour(String terme, String login) {
        return rechercher(terme).stream().map(p -> pour(p, login)).toList();
    }

    @Transactional(readOnly = true)
    @Override
    public Personne fichePour(Long id, String login) {
        return pour(trouverOuErreur(id), login);
    }

    /** Crée une personne : nom et prénom obligatoires, CIN unique. */
    @Transactional
    @Override
    public Personne enregistrer(PersonneRequest requete, String login) {
        valider(requete);
        if (cinDejaUtilise(requete.cin(), null)) {
            throw new IllegalStateException("Ce CIN existe déjà");
        }
        Personne personne = creer(requete.nom(), requete.prenom(), requete.cin(), requete.telephone(), requete.adresse());
        personne = completer(personne, requete);
        audit.enregistrer(ActionAudit.PERSONNE_CREEE, "Personne " + personne.getId() + " enregistrée");
        return pour(personne, login);
    }

    /** Modifie une personne. Un grade qui ne voit pas les données sensibles ne peut pas les changer. */
    @Transactional
    @Override
    public Personne mettreAJour(Long id, PersonneRequest envoyee, String login) {
        Personne actuelle = trouverOuErreur(id);
        PersonneRequest requete = acces.voitDonneesSensibles(login) ? envoyee : envoyee.avecDonneesSensiblesDe(actuelle);
        valider(requete);
        if (cinDejaUtilise(requete.cin(), id)) {
            throw new IllegalStateException("Ce CIN appartient déjà à une autre personne");
        }
        actuelle.modifier(requete.nom().trim(), requete.prenom().trim(),
                texte(requete.cin()), texte(requete.telephone()), texte(requete.adresse()));
        Personne enregistree = completer(repository.save(actuelle), requete);
        audit.enregistrer(ActionAudit.PERSONNE_MODIFIEE, "Personne " + id + " modifiée");
        return pour(enregistree, login);
    }

    private Personne trouverOuErreur(Long id) {
        return repository.findById(id).orElseThrow(() -> new EntityNotFoundException("Personne introuvable"));
    }

    private Personne pour(Personne personne, String login) {
        return acces.voitDonneesSensibles(login) ? personne : personne.masquee();
    }

    private static void valider(PersonneRequest requete) {
        if (requete.nom() == null || requete.nom().isBlank()) {
            throw new IllegalArgumentException("Le nom est obligatoire");
        }
        if (requete.prenom() == null || requete.prenom().isBlank()) {
            throw new IllegalArgumentException("Le prénom est obligatoire");
        }
    }

    @Override
    public List<Personne> lister() {
        return repository.findAll();
    }

    /** Sans terme, renvoie toutes les personnes. Sinon, cherche dans le nom ou le prénom. */
    @Override
    public List<Personne> rechercher(String terme) {
        if (terme == null || terme.isBlank()) {
            return repository.findAll();
        }
        String motif = terme.trim();
        return repository.findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(motif, motif);
    }

    @Override
    public Optional<Personne> trouver(Long id) {
        return repository.findById(id);
    }

    /** Vrai si ce CIN appartient déjà à une autre personne. Un CIN vide n'est jamais en double. */
    @Override
    public boolean cinDejaUtilise(String cin, Long idExclu) {
        String valeur = texte(cin);
        if (valeur == null) {
            return false;
        }
        return idExclu == null
                ? repository.existsByCin(valeur)
                : repository.existsByCinAndIdNot(valeur, idExclu);
    }

    @Override
    public Personne creer(String nom, String prenom, String cin, String telephone, String adresse) {
        return repository.save(new Personne(
                nom.trim(), prenom.trim(), texte(cin), texte(telephone), texte(adresse)));
    }

    @Override
    public Optional<Personne> modifier(Long id, String nom, String prenom, String cin,
                                       String telephone, String adresse) {
        return repository.findById(id).map(personne -> {
            personne.modifier(nom.trim(), prenom.trim(), texte(cin), texte(telephone), texte(adresse));
            return repository.save(personne);
        });
    }

    @Override
    public Personne completer(Personne personne, PersonneRequest r) {
        personne.completer(r.type(), r.dateNaissance(), texte(r.nationalite()), texte(r.email()), texte(r.observations()));
        if (r.actif() != null) {
            personne.changerActif(r.actif());
        }
        return repository.save(personne);
    }

    /** Supprime les espaces. Renvoie null si le texte est vide : la base attend NULL, pas une chaîne vide. */
    private static String texte(String valeur) {
        if (valeur == null || valeur.isBlank()) {
            return null;
        }
        return valeur.trim();
    }
}