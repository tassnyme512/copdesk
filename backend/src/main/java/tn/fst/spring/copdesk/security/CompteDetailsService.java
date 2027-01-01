package tn.fst.spring.copdesk.security;

import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.repository.CompteRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Dit à Spring Security comment trouver un compte à partir du login.
 *
 * <p>Le rôle devient « ROLE_OFFICIER », « ROLE_ADMINISTRATEUR »… : c'est ce que lit
 * {@code @PreAuthorize("hasRole('OFFICIER')")}. Un compte désactivé ne peut pas se connecter.
 */
@Service
public class CompteDetailsService implements UserDetailsService {

    private final CompteRepository comptes;

    public CompteDetailsService(CompteRepository comptes) {
        this.comptes = comptes;
    }

    @Override
    public UserDetails loadUserByUsername(String login) {
        Compte compte = comptes.findByLogin(login)
                .orElseThrow(() -> new UsernameNotFoundException("Compte inconnu"));
        return User.withUsername(compte.getLogin())
                .password(compte.getMotDePasseHash())
                .roles(compte.getRole().name())
                .disabled(!compte.isActif())
                .build();
    }
}
