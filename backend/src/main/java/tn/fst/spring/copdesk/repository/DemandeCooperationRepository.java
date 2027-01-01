package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.DemandeCooperation;
import tn.fst.spring.copdesk.entity.StatutDemande;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DemandeCooperationRepository extends JpaRepository<DemandeCooperation, Long> {

    /** Les demandes envoyées ou reçues par un commissariat, les plus récentes en premier. */
    @Query("""
            select d from DemandeCooperation d
            where d.commissariatEmetteur.id = :commissariatId
               or d.commissariatDestinataire.id = :commissariatId
            order by d.dateDemande desc, d.id desc""")
    List<DemandeCooperation> trouverPourCommissariat(@Param("commissariatId") Long commissariatId);

    /** Partage (F5) : les affaires liées à une demande acceptée que ce commissariat a envoyée ou reçue. */
    @Query("""
            select distinct d.affaire.id from DemandeCooperation d
            where d.statut = :statut
              and (d.commissariatEmetteur.id = :commissariatId or d.commissariatDestinataire.id = :commissariatId)""")
    List<Long> affairesPartageesAvecCommissariat(
            @Param("commissariatId") Long commissariatId, @Param("statut") StatutDemande statut);

    /** Partage (F5) : les affaires liées à une demande acceptée qui implique ce département. */
    @Query("""
            select distinct d.affaire.id from DemandeCooperation d join d.departements dep
            where d.statut = :statut and dep.id = :departementId""")
    List<Long> affairesPartageesAvecDepartement(
            @Param("departementId") Long departementId, @Param("statut") StatutDemande statut);

    /** Les affaires qu'un commissariat peut joindre à une demande : les siennes. */
    @Query("select a from Affaire a where a.commissariat.id = :commissariatId order by a.reference")
    List<Affaire> affairesDuCommissariat(@Param("commissariatId") Long commissariatId);

    /** Le chef d'un commissariat : il signe la demande tant que la connexion (1.6) n'existe pas. */
    @Query("select c.chef.id from Commissariat c where c.id = :commissariatId")
    Optional<Long> chefDuCommissariat(@Param("commissariatId") Long commissariatId);
}
