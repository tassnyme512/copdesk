package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.CompteResume;
import tn.fst.spring.copdesk.dto.EmployeSansCompte;
import tn.fst.spring.copdesk.dto.ModificationCompte;
import tn.fst.spring.copdesk.dto.NouveauCompte;
import java.util.List;

/** Les règles sur les comptes (tâches 1.9 et 1.10). */
public interface ICompteService {

    /** Tous les comptes, triés par login, sans mot de passe. */
    List<CompteResume> lister();

    List<EmployeSansCompte> employesSansCompte();

    /**
     * Tâche 1.9 : crée le compte d'un employé. Le mot de passe est haché avec BCrypt.
     * Erreur 404 si l'employé n'existe pas, 409 s'il a déjà un compte ou si le login est pris.
     */
    CompteResume creer(NouveauCompte demande);

    CompteResume lire(Long id);

    /**
     * Tâche 1.10 : change le rôle, la langue et le statut d'un compte.
     * Un compte désactivé ne peut plus se connecter (voir CompteDetailsService).
     * L'administrateur ne peut ni se désactiver ni retirer son propre rôle : erreur 409,
     * sinon il pourrait se bloquer dehors.
     */
    CompteResume modifier(Long id, ModificationCompte demande, String loginConnecte);
}
