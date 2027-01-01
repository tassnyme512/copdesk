package com.copdesk.affaires;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AffaireRepository extends JpaRepository<Affaire, Long>, JpaSpecificationExecutor<Affaire> {

    /**
     * Le plus grand numéro déjà donné dans l'année : 12 si la dernière affaire est « PV-2026-012 », 0 s'il n'y en a pas.
     * Les références écrites autrement (« PV-SFX-2026-001 ») ne comptent pas.
     */
    @Query(value = """
            SELECT COALESCE(MAX(CAST(split_part(reference, '-', 3) AS INTEGER)), 0)
            FROM affaire
            WHERE reference ~ ('^PV-' || :annee || '-[0-9]{1,6}$')
            """, nativeQuery = true)
    int dernierNumero(@Param("annee") String annee);
}
