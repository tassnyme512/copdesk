package com.copdesk.affaires;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AffaireRepository extends JpaRepository<Affaire, Long> {

    /** Les affaires confiées à un officier. Spring écrit la requête d'après le nom. */
    List<Affaire> findByOfficiers_Id(Long officierId, Sort tri);

    /** Les affaires du département dirigé par ce chef. */
    List<Affaire> findByDepartement_ChefDepartement_Id(Long chefId, Sort tri);

    boolean existsByReference(String reference);

    /** Les affaires du commissariat dirigé par ce chef. En SQL, car Commissariat n'a pas de champ « chef ». */
    @Query(value = """
            SELECT a.* FROM affaire a
            JOIN commissariat c ON c.id = a.commissariat_id
            WHERE c.chef_id = :chefId
            ORDER BY a.date_creation DESC, a.id DESC
            """, nativeQuery = true)
    List<Affaire> duCommissariatDirigePar(@Param("chefId") Long chefId);

    /** L'employé d'un compte. En SQL, car l'entité Compte (tâche 1.1) n'existe pas encore. */
    @Query(value = "SELECT employe_id FROM compte WHERE login = :login", nativeQuery = true)
    Optional<Long> trouverEmployeId(@Param("login") String login);
}
