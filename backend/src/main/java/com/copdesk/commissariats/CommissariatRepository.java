package com.copdesk.commissariats;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommissariatRepository extends JpaRepository<Commissariat, Long> {

    Optional<Commissariat> findFirstByOrderByIdAsc();
}
