package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Commissariat;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommissariatRepository extends JpaRepository<Commissariat, Long> {

    Optional<Commissariat> findFirstByOrderByIdAsc();

    /** Le commissariat que dirige cet employé (JPQL : c.chef est l'association « dirige »). */
    @Query("select c.id from Commissariat c where c.chef.id = :employeId")
    Optional<Long> idDirigePar(@Param("employeId") Long employeId);
}
