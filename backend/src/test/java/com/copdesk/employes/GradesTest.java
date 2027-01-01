package com.copdesk.employes;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.copdesk.personnes.Personne;
import org.junit.jupiter.api.Test;

class GradesTest {

    @Test
    void lesDonneesSensiblesCommencentAuGradeInspecteur() {
        assertEquals(false, Grades.voitDonneesSensibles("Agent"));
        assertEquals(false, Grades.voitDonneesSensibles("Brigadier"));
        assertEquals(true, Grades.voitDonneesSensibles("Inspecteur"));
        assertEquals(true, Grades.voitDonneesSensibles(" commissaire "));
        assertEquals(false, Grades.voitDonneesSensibles("Grade inventé"));
        assertEquals(false, Grades.voitDonneesSensibles(null));
    }

    @Test
    void uneCopieMasqueeCacheLeCinLeTelephoneEtLAdresse() {
        Personne personne = new Personne("Ben Ali", "Karim", "01234567", "20 000 000", null);

        Personne copie = personne.masquee();

        assertEquals("Karim", copie.getPrenom());
        assertEquals(Personne.MASQUE, copie.getCin());
        assertEquals(Personne.MASQUE, copie.getTelephone());
        assertEquals(null, copie.getAdresse());
        assertEquals(true, copie.isMasquee());
        assertEquals("01234567", personne.getCin());
    }
}
