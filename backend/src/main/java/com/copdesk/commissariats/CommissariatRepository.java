package com.copdesk.commissariats;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommissariatRepository extends JpaRepository<Commissariat, Long> {

    Optional<Commissariat> findFirstByOrderByIdAsc();

    @Query(value = "select id from commissariat where chef_id = :employeId", nativeQuery = true)
    Optional<Long> idDirigePar(@Param("employeId") Long employeId);
}
