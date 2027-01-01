package com.copdesk.comptes;

import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Tâche 1.11 : lire son profil, changer son mot de passe et sa langue. */
@Service
public class ProfilService {

    private final CompteRepository comptes;
    private final PasswordEncoder encodeur;
    private final AuditService audit;

    public ProfilService(CompteRepository comptes, PasswordEncoder encodeur, AuditService audit) {
        this.comptes = comptes;
        this.encodeur = encodeur;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public ProfilResume lire(String login) {
        return ProfilResume.depuis(compte(login));
    }

    /** Vérifie l'ancien mot de passe, puis enregistre le hachage BCrypt du nouveau. */
    @Transactional
    public void changerMotDePasse(String login, ChangementMotDePasse demande) {
        Compte compte = compte(login);
        if (!encodeur.matches(demande.actuel(), compte.getMotDePasseHash())) {
            throw new IllegalArgumentException("Mot de passe actuel incorrect");
        }
        compte.setMotDePasseHash(encodeur.encode(demande.nouveau()));
        audit.enregistrer(ActionAudit.MOT_DE_PASSE_MODIFIE, "Mot de passe changé depuis « Mon profil »");
    }

    @Transactional
    public void changerLangue(String login, String langue) {
        compte(login).setLangue(langue);
        audit.enregistrer(ActionAudit.LANGUE_MODIFIEE, "Langue de l'interface : " + langue.toUpperCase());
    }

    private Compte compte(String login) {
        return comptes.findByLogin(login)
                .orElseThrow(() -> new AuthenticationCredentialsNotFoundException("Compte introuvable : reconnectez-vous."));
    }
}
