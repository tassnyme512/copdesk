package tn.fst.spring.copdesk.entity;

import java.util.List;

/**
 * Les grades, du plus bas au plus haut. Le cahier des charges demande que chaque employé
 * voie les données permises par son grade : ici, les données sensibles d'une personne
 * (CIN, téléphone, adresse, date de naissance) à partir du grade « Inspecteur ».
 */
public final class Grades {

    public static final List<String> ORDRE = List.of(
            "Agent",
            "Brigadier",
            "Inspecteur",
            "Inspecteur principal",
            "Lieutenant",
            "Capitaine",
            "Commandant",
            "Commissaire",
            "Commissaire principal",
            "Administrateur");

    /** Premier grade qui voit les données sensibles des personnes. */
    public static final String MINIMUM_DONNEES_SENSIBLES = "Inspecteur";

    private Grades() {
    }

    /** La place du grade dans {@link #ORDRE}, sans tenir compte des majuscules ; -1 s'il est inconnu. */
    public static int niveau(String grade) {
        if (grade == null) {
            return -1;
        }
        for (int i = 0; i < ORDRE.size(); i++) {
            if (ORDRE.get(i).equalsIgnoreCase(grade.trim())) {
                return i;
            }
        }
        return -1;
    }

    public static boolean existe(String grade) {
        return niveau(grade) >= 0;
    }

    /** Un grade inconnu ne voit pas les données sensibles. */
    public static boolean voitDonneesSensibles(String grade) {
        return niveau(grade) >= niveau(MINIMUM_DONNEES_SENSIBLES);
    }
}
