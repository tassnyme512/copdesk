package com.copdesk.affaires;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AffaireRepository extends JpaRepository<Affaire, Long> {

    /** Toutes les affaires, les plus récentes en premier. Spring écrit la requête d'après le nom. */
    List<Affaire> findAllByOrderByDateCreationDescIdDesc();

    boolean existsByReference(String reference);
}
