package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.ChangementMotDePasse;
import tn.fst.spring.copdesk.dto.ProfilResume;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.repository.CompteRepository;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IProfilService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Tâche 1.11 : lire son profil, changer son mot de passe et sa langue. */
@Service
@RequiredArgsConstructor
public class ProfilServiceImpl implements IProfilService {

    private final CompteRepository comptes;
    private final PasswordEncoder encodeur;
    private final IAuditService audit;

    @Transactional(readOnly = true)
    @Override
    public ProfilResume lire(String login) {
        return ProfilResume.depuis(compte(login));
    }

    /** Vérifie l'ancien mot de passe, puis enregistre le hachage BCrypt du nouveau. */
    @Transactional
    @Override
    public void changerMotDePasse(String login, ChangementMotDePasse demande) {
        Compte compte = compte(login);
        if (!encodeur.matches(demande.actuel(), compte.getMotDePasseHash())) {
            throw new IllegalArgumentException("Mot de passe actuel incorrect");
        }
        compte.setMotDePasseHash(encodeur.encode(demande.nouveau()));
        audit.enregistrer(ActionAudit.MOT_DE_PASSE_MODIFIE, "Mot de passe changé depuis « Mon profil »");
    }

    @Transactional
    @Override
    public void changerLangue(String login, String langue) {
        compte(login).setLangue(langue);
        audit.enregistrer(ActionAudit.LANGUE_MODIFIEE, "Langue de l'interface : " + langue.toUpperCase());
    }

    private Compte compte(String login) {
        return comptes.findByLogin(login)
                .orElseThrow(() -> new AuthenticationCredentialsNotFoundException("Compte introuvable : reconnectez-vous."));
    }
}
