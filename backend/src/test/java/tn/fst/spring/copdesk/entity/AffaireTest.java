package tn.fst.spring.copdesk.entity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class AffaireTest {

    private static Affaire ouverte() {
        Affaire affaire = new Affaire();
        affaire.setStatut(StatutAffaire.OUVERTE);
        return affaire;
    }

    @Test
    void uneEnqueteFaitPasserLAffaireEnEnquete() {
        Affaire affaire = ouverte();
        affaire.noterProcedure(TypeProcedure.PLAINTE);
        assertEquals(StatutAffaire.OUVERTE, affaire.getStatut());
        affaire.noterProcedure(TypeProcedure.ENQUETE);
        assertEquals(StatutAffaire.EN_ENQUETE, affaire.getStatut());
    }

    @Test
    void onNArchiveQuUneAffaireCloturee() {
        Affaire affaire = ouverte();
        assertThrows(IllegalStateException.class, affaire::archiver);
        assertThrows(IllegalStateException.class, affaire::cloturer);
        affaire.noterProcedure(TypeProcedure.ENQUETE);
        affaire.cloturer();
        assertThrows(IllegalStateException.class, () -> affaire.noterProcedure(TypeProcedure.ENQUETE));
        affaire.archiver();
        assertEquals(StatutAffaire.ARCHIVEE, affaire.getStatut());
    }
}
