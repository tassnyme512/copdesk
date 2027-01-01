package com.copdesk.comptes;

import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Les règles sur les comptes (tâches 1.9 et 1.10). */
@Service
public class CompteService {

    private final CompteRepository comptes;
    private final EmployeRepository employes;
    private final PasswordEncoder encodeur;
    private final AuditService audit;

    public CompteService(
            CompteRepository comptes, EmployeRepository employes, PasswordEncoder encodeur, AuditService audit) {
        this.comptes = comptes;
        this.employes = employes;
        this.encodeur = encodeur;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<EmployeSansCompte> employesSansCompte() {
        return comptes.employesSansCompte().stream().map(EmployeSansCompte::depuis).toList();
    }

    /**
     * Tâche 1.9 : crée le compte d'un employé. Le mot de passe est haché avec BCrypt.
     * Erreur 404 si l'employé n'existe pas, 409 s'il a déjà un compte ou si le login est pris.
     */
    @Transactional
    public CompteResume creer(NouveauCompte demande) {
        Employe employe = employes.findById(demande.employeId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employé introuvable"));
        String login = demande.login().trim();
        if (comptes.existsByEmployeId(employe.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "EMPLOYE_A_DEJA_UN_COMPTE");
        }
        if (comptes.existsByLogin(login)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "LOGIN_DEJA_PRIS");
        }

        Compte compte = new Compte();
        compte.setEmploye(employe);
        compte.setLogin(login);
        compte.setMotDePasseHash(encodeur.encode(demande.motDePasse()));
        compte.setRole(demande.role());
        compte.setLangue(demande.langue());
        compte.setActif(true);
        comptes.save(compte);

        audit.enregistrer(ActionAudit.COMPTE_CREE, "Compte « " + login + " » créé pour "
                + employe.getPrenom() + " " + employe.getNom() + " (" + demande.role() + ")");
        return CompteResume.depuis(compte);
    }

    @Transactional(readOnly = true)
    public CompteResume lire(Long id) {
        return CompteResume.depuis(compte(id));
    }

    /**
     * Tâche 1.10 : change le rôle, la langue et le statut d'un compte.
     * Un compte désactivé ne peut plus se connecter (voir CompteDetailsService).
     * L'administrateur ne peut ni se désactiver ni retirer son propre rôle : erreur 409,
     * sinon il pourrait se bloquer dehors.
     */
    @Transactional
    public CompteResume modifier(Long id, ModificationCompte demande, String loginConnecte) {
        Compte compte = compte(id);
        boolean soiMeme = compte.getLogin().equals(loginConnecte);
        if (soiMeme && (!demande.actif() || demande.role() != RoleCompte.ADMINISTRATEUR)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "PROPRE_COMPTE");
        }

        String qui = "« " + compte.getLogin() + " »";
        if (compte.getRole() != demande.role()) {
            audit.enregistrer(ActionAudit.ROLE_MODIFIE,
                    "Compte " + qui + " : " + compte.getRole() + " → " + demande.role());
            compte.setRole(demande.role());
        }
        if (compte.isActif() != demande.actif()) {
            audit.enregistrer(demande.actif() ? ActionAudit.COMPTE_ACTIVE : ActionAudit.COMPTE_DESACTIVE,
                    "Compte " + qui + (demande.actif() ? " réactivé" : " désactivé"));
            compte.setActif(demande.actif());
            if (demande.actif()) {
                compte.setTentativesEchouees(0); // réactiver débloque aussi le compte
            }
        }
        compte.setLangue(demande.langue());
        return CompteResume.depuis(compte);
    }

    private Compte compte(Long id) {
        return comptes.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compte introuvable"));
    }
}
