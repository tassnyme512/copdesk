package com.copdesk.affaires;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProcedureRepository extends JpaRepository<Procedure, Long> {

    /** L'historique d'une affaire, dans l'ordre des dates. */
    List<Procedure> findByAffaireIdOrderByDateProcedureAscIdAsc(Long affaireId);
}
