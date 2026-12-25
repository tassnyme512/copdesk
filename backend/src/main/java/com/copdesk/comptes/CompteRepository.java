package com.copdesk.comptes;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CompteRepository extends JpaRepository<Compte, Long> {

    /** Cherche le compte qui a ce login (utilisé à la connexion). */
    Optional<Compte> findByLogin(String login);
}
