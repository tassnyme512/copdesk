package com.copdesk.auth;

import lombok.RequiredArgsConstructor;
import com.copdesk.comptes.CompteRepository;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Ce que les écrans affichent de la personne connectée (nom, rôle, langue). */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements IAuthService {

    private final CompteRepository comptes;

    @Transactional(readOnly = true)
    @Override
    public Optional<UtilisateurConnecte> utilisateur(String login) {
        return comptes.findByLogin(login).map(UtilisateurConnecte::depuis);
    }
}
