package com.copdesk.affaires;

import com.copdesk.affaires.dto.PersonneAffaire;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProcedureRepository extends JpaRepository<Procedure, Long> {

    /** L'historique d'une affaire, dans l'ordre des dates. */
    List<Procedure> findByAffaireIdOrderByDateProcedureAscIdAsc(Long affaireId);

    /** Les personnes impliquées dans une affaire. En SQL, car l'entité Implication est dans le lot 4. */
    @Query(value = """
            SELECT p.id AS id, p.nom AS nom, p.prenom AS prenom, i.role AS role
            FROM implication i
            JOIN personne p ON p.id = i.personne_id
            WHERE i.affaire_id = :affaireId
            ORDER BY p.nom, p.prenom
            """, nativeQuery = true)
    List<PersonneAffaire> personnesDe(@Param("affaireId") Long affaireId);
}
