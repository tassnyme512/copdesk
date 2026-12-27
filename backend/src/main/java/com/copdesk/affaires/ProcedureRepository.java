package com.copdesk.affaires;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProcedureRepository extends JpaRepository<Procedure, Long> {

    List<Procedure> findAllByAffaireIdOrderByDateProcedureDesc(Long affaireId);
}
