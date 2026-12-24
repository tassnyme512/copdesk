package com.copdesk.personnes;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ImplicationRepository extends JpaRepository<Implication, Long> {

    boolean existsByAffaireIdAndPersonneId(Long affaireId, Long personneId);

    @Query(value = """
            SELECT a.reference AS reference, a.description AS description,
                   a.statut AS statut, i.role AS role
            FROM implication i
            JOIN affaire a ON a.id = i.affaire_id
            WHERE i.personne_id = :personneId
            ORDER BY a.date_creation DESC
            """, nativeQuery = true)
    List<AffaireLieeLigne> trouverAffairesDe(@Param("personneId") Long personneId);

    interface AffaireLieeLigne {
        String getReference();
        String getDescription();
        String getStatut();
        String getRole();
    }
}