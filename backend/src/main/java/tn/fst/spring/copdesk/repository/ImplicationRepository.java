package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Implication;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ImplicationRepository extends JpaRepository<Implication, Long> {

    boolean existsByAffaire_IdAndPersonne_Id(Long affaireId, Long personneId);

    @Query(value = """
            SELECT a.reference AS reference, a.description AS description,
                   a.statut AS statut, i.role AS role
            FROM implication i
            JOIN affaire a ON a.id = i.affaire_id
            WHERE i.personne_id = :personneId
            ORDER BY a.date_creation DESC
            """, nativeQuery = true)
    List<AffaireLieeLigne> trouverAffairesDe(@Param("personneId") Long personneId);

    @Query(value = """
            SELECT p.id AS id, CONCAT(p.prenom, ' ', p.nom) AS nom, i.role AS role,
                   i.date_implication AS date, i.remarque AS remarque
            FROM implication i
            JOIN personne p ON p.id = i.personne_id
            WHERE i.affaire_id = :affaireId
            ORDER BY p.nom
            """, nativeQuery = true)
    List<PersonneLieeLigne> trouverPersonnesDe(@Param("affaireId") Long affaireId);

    interface PersonneLieeLigne {
        Long getId();
        String getNom();
        String getRole();
        java.time.LocalDate getDate();
        String getRemarque();
    }

    interface AffaireLieeLigne {
        String getReference();
        String getDescription();
        String getStatut();
        String getRole();
    }
}