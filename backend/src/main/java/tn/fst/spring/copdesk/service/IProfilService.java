package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.ChangementMotDePasse;
import tn.fst.spring.copdesk.dto.ProfilResume;
/** Tâche 1.11 : lire son profil, changer son mot de passe et sa langue. */
public interface IProfilService {

    ProfilResume lire(String login);

    /** Vérifie l'ancien mot de passe, puis enregistre le hachage BCrypt du nouveau. */
    void changerMotDePasse(String login, ChangementMotDePasse demande);

    void changerLangue(String login, String langue);
}
