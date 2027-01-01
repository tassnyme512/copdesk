package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.PersonneRequest;
import tn.fst.spring.copdesk.entity.Personne;
import java.util.List;
import java.util.Optional;

/** Les personnes impliquées dans les affaires. Implémenté par PersonneServiceImpl. */
public interface IPersonneService {

    /** Recherche, avec les données sensibles cachées si le grade ne suffit pas (voir Grades). */
    List<Personne> rechercherPour(String terme, String login);

    Personne fichePour(Long id, String login);

    /** Crée une personne : nom et prénom obligatoires, CIN unique. */
    Personne enregistrer(PersonneRequest requete, String login);

    /** Modifie une personne. Un grade qui ne voit pas les données sensibles ne peut pas les changer. */
    Personne mettreAJour(Long id, PersonneRequest envoyee, String login);

    List<Personne> lister();

    /** Sans terme, renvoie toutes les personnes. Sinon, cherche dans le nom ou le prénom. */
    List<Personne> rechercher(String terme);

    Optional<Personne> trouver(Long id);

    /** Vrai si ce CIN appartient déjà à une autre personne. Un CIN vide n'est jamais en double. */
    boolean cinDejaUtilise(String cin, Long idExclu);

    Personne creer(String nom, String prenom, String cin, String telephone, String adresse);

    Optional<Personne> modifier(Long id, String nom, String prenom, String cin, String telephone, String adresse);

    Personne completer(Personne personne, PersonneRequest r);
}
