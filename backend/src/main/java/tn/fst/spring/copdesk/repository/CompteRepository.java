package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.Employe;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface CompteRepository extends JpaRepository<Compte, Long> {

    /** Cherche le compte qui a ce login (utilisé à la connexion). */
    Optional<Compte> findByLogin(String login);

    boolean existsByLogin(String login);

    boolean existsByEmployeId(Long employeId);

    /** Tâche 1.9 : les employés qui n'ont pas encore de compte, triés par nom. */
    @Query("select e from Employe e where not exists (select c from Compte c where c.employe = e) order by e.nom, e.prenom")
    List<Employe> employesSansCompte();
}
