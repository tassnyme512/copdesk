package com.copdesk.personnes;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PersonneRepository extends JpaRepository<Personne, Long> {

    boolean existsByCin(String cin);

    boolean existsByCinAndIdNot(String cin, Long id);

    List<Personne> findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(String nom, String prenom);
}
