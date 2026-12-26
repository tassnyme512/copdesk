package com.copdesk.comptes;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Tâche 1.11 : lire son profil, changer son mot de passe et sa langue. */
@Service
public class ProfilService {

    private final CompteRepository comptes;
    private final PasswordEncoder encodeur;

    public ProfilService(CompteRepository comptes, PasswordEncoder encodeur) {
        this.comptes = comptes;
        this.encodeur = encodeur;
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
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mot de passe actuel incorrect");
        }
        compte.setMotDePasseHash(encodeur.encode(demande.nouveau()));
    }

    @Transactional
    public void changerLangue(String login, String langue) {
        compte(login).setLangue(langue);
    }

    private Compte compte(String login) {
        return comptes.findByLogin(login)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
