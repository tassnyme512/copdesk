package tn.fst.spring.copdesk.repository;

import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.StatutAffaire;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.data.jpa.domain.Specification;

/**
 * La règle « qui voit quelle affaire », écrite pour la base de données : c'est MySQL qui trie,
 * au lieu de charger toutes les affaires puis de les filtrer en Java. Même règle que
 * {@code AffaireServiceImpl.visible}, qui sert pour une seule affaire.
 */
public final class Perimetre {

    private Perimetre() {
    }

    /** Administrateur : toutes les affaires. */
    public static Specification<Affaire> toutes() {
        return (racine, requete, cb) -> cb.conjunction();
    }

    /** Chef de commissariat : les affaires de son commissariat, et celles partagées par une coopération. */
    public static Specification<Affaire> commissariat(Long commissariatId, Set<Long> partagees) {
        return (racine, requete, cb) -> ouPartagee(
                cb.equal(racine.get("commissariat").get("id"), commissariatId), racine, cb, partagees);
    }

    /** Chef de département : les affaires de son département, et celles partagées par une coopération. */
    public static Specification<Affaire> departement(Long departementId, Set<Long> partagees) {
        return (racine, requete, cb) -> ouPartagee(
                cb.equal(racine.get("departement").get("id"), departementId), racine, cb, partagees);
    }

    /** Officier : les affaires qui lui sont confiées. */
    public static Specification<Affaire> officier(Long officierId) {
        return (racine, requete, cb) -> {
            Subquery<Long> confiees = requete.subquery(Long.class);
            Root<Affaire> affaire = confiees.from(Affaire.class);
            confiees.select(affaire.get("id"))
                    .where(cb.equal(affaire.join("officiers").get("id"), officierId));
            return racine.get("id").in(confiees);
        };
    }

    /** Aucune affaire (un chef sans département, par exemple). */
    public static Specification<Affaire> aucune() {
        return (racine, requete, cb) -> cb.disjunction();
    }

    public static Specification<Affaire> statut(StatutAffaire statut) {
        return (racine, requete, cb) -> cb.equal(racine.get("statut"), statut);
    }

    /** Les filtres de la page « Affaires » : texte (référence ou description), statut, nom du département. */
    public static Specification<Affaire> filtres(String recherche, StatutAffaire statut, String departement) {
        return (racine, requete, cb) -> {
            List<Predicate> conditions = new ArrayList<>();
            if (recherche != null && !recherche.isBlank()) {
                String motif = "%" + recherche.trim().toLowerCase(Locale.ROOT) + "%";
                conditions.add(cb.or(
                        cb.like(cb.lower(racine.get("reference")), motif),
                        cb.like(cb.lower(racine.get("description")), motif)));
            }
            if (statut != null) {
                conditions.add(cb.equal(racine.get("statut"), statut));
            }
            if (departement != null && !departement.isBlank()) {
                Join<Affaire, Departement> d = racine.join("departement", JoinType.LEFT);
                conditions.add(cb.equal(d.get("nom"), departement));
            }
            return cb.and(conditions.toArray(Predicate[]::new));
        };
    }

    private static Predicate ouPartagee(
            Predicate sienne, Root<Affaire> racine, jakarta.persistence.criteria.CriteriaBuilder cb, Set<Long> partagees) {
        return partagees.isEmpty() ? sienne : cb.or(sienne, racine.get("id").in(partagees));
    }
}
