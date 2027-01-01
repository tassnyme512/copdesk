package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Affaire;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AffaireRepository extends JpaRepository<Affaire, Long>, JpaSpecificationExecutor<Affaire> {

    /**
     * Le plus grand numéro déjà donné dans l'année : 12 si la dernière affaire est « PV-2026-012 », 0 s'il n'y en a pas.
     * Les références écrites autrement (« PV-SFX-2026-001 ») ne comptent pas.
     * SQL natif (MySQL) : JPQL ne connaît pas les expressions régulières (REGEXP).
     */
    /** Statistiques : nombre d'affaires par statut (requête JPQL avec GROUP BY). */
    @Query("select a.statut, count(a) from Affaire a group by a.statut order by a.statut")
    List<Object[]> compterParStatut();

    /** Statistiques : nombre d'affaires par département, « — » pour une affaire sans département. */
    @Query("select coalesce(d.nom, '—'), count(a) from Affaire a left join a.departement d group by d.nom order by d.nom")
    List<Object[]> compterParDepartement();

    @Query(value = """
            SELECT COALESCE(MAX(CAST(SUBSTRING_INDEX(reference, '-', -1) AS UNSIGNED)), 0)
            FROM affaire
            WHERE reference REGEXP CONCAT('^PV-', :annee, '-[0-9]{1,6}$')
            """, nativeQuery = true)
    int dernierNumero(@Param("annee") String annee);
}
