package com.copdesk.affaires;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProcedureRepository extends JpaRepository<Procedure, Long> {

    List<Procedure> findAllByAffaireIdOrderByDateProcedureDesc(Long affaireId);
}
