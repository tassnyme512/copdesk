package com.copdesk.departements;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface DepartementRepository
        extends JpaRepository<Departement, Long> {
    Optional<Departement> findByChefDepartement_Id(Long chefDepartementId);
}
