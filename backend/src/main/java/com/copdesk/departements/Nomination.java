package com.copdesk.departements;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/**
 * Change le type d'un employé (officier / chef de département). Avec l'héritage JOINED,
 * cela revient à déplacer sa ligne d'une table fille à l'autre : JPA ne sait pas le faire,
 * d'où le SQL. Le rôle du compte suit.
 */
@Component
public class Nomination {

    @PersistenceContext
    private EntityManager em;

    /** Nomme le nouveau chef ; l'ancien redevient officier. Vide le contexte JPA. */
    public void preparer(Long departementId, Long ancienChefId, Long nouveauChefId) {
        em.flush();
        if (compter("select count(*) from officiers where id = :id", nouveauChefId) > 0) {
            long ouvertes = compter("""
                    select count(*) from affaire_officier ao
                    join affaire a on a.id = ao.affaire_id
                    where ao.officier_id = :id and a.statut in ('OUVERTE', 'EN_ENQUETE')""", nouveauChefId);
            if (ouvertes > 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Cet officier a encore des affaires ouvertes : confiez-les d'abord à un autre officier.");
            }
            executer("delete from officiers where id = :id", nouveauChefId);
            executer("insert into chefs_departement (id) values (:id)", nouveauChefId);
        }
        // Aussi pour un employé déjà de type chef dont le compte est resté « officier ».
        executer("update compte set role = 'CHEF_DEPARTEMENT' where employe_id = :id and role = 'OFFICIER'",
                nouveauChefId);
        if (ancienChefId != null && !ancienChefId.equals(nouveauChefId)) {
            executer("update departement set chef_departement_id = null where id = :id", departementId);
            executer("delete from chefs_departement where id = :id", ancienChefId);
            executer("insert into officiers (id) values (:id)", ancienChefId);
            executer("update compte set role = 'OFFICIER' where employe_id = :id and role = 'CHEF_DEPARTEMENT'",
                    ancienChefId);
        }
        em.clear();
    }

    private long compter(String sql, Long id) {
        return ((Number) em.createNativeQuery(sql).setParameter("id", id).getSingleResult()).longValue();
    }

    private void executer(String sql, Long id) {
        em.createNativeQuery(sql).setParameter("id", id).executeUpdate();
    }
}
