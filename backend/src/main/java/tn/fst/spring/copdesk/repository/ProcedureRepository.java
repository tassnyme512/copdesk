package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Procedure;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProcedureRepository extends JpaRepository<Procedure, Long> {

    /** L'historique d'une affaire, dans l'ordre des dates. */
    List<Procedure> findByAffaire_IdOrderByDateProcedureAscIdAsc(Long affaireId);
}
