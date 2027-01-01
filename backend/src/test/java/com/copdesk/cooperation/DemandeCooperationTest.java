package com.copdesk.cooperation;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.copdesk.affaires.Affaire;
import com.copdesk.affaires.StatutAffaire;
import com.copdesk.commissariats.Commissariat;
import com.copdesk.departements.Departement;
import java.time.LocalDate;
import java.util.Set;
import org.junit.jupiter.api.Test;

class DemandeCooperationTest {

    private static final Long TUNIS = 1L;
    private static final Long SFAX = 2L;
    private static final LocalDate AUJOURDHUI = LocalDate.of(2026, 12, 24);

    private static DemandeCooperation demandeDeTunisVersSfax() {
        DemandeCooperation demande = new DemandeCooperation();
        demande.setId(7L);
        demande.setDateDemande(LocalDate.of(2026, 12, 3));
        demande.setCommissariatEmetteur(commissariat(TUNIS));
        demande.setCommissariatDestinataire(commissariat(SFAX));
        return demande;
    }

    private static Commissariat commissariat(Long id) {
        Commissariat commissariat = new Commissariat();
        commissariat.setId(id);
        return commissariat;
    }

    private static Departement departement(Long commissariatId) {
        Departement departement = new Departement();
        departement.setNom("Police judiciaire");
        departement.setCommissariat(commissariat(commissariatId));
        return departement;
    }

    @Test
    void uneDemandeEstEnvoyeePourLUnEtRecuePourLAutre() {
        DemandeCooperation demande = demandeDeTunisVersSfax();

        assertEquals(true, demande.estEnvoyeePar(TUNIS));
        assertEquals(true, demande.estRecuePar(SFAX));
        assertEquals(false, demande.estRecuePar(TUNIS));
        assertEquals(StatutDemande.EN_ATTENTE, demande.getStatut());
        assertEquals("COOP-2026-0007", demande.getReference());
    }

    @Test
    void leDestinataireAccepteUneSeuleFois() {
        DemandeCooperation demande = demandeDeTunisVersSfax();

        demande.accepter(SFAX, AUJOURDHUI);

        assertEquals(StatutDemande.ACCEPTEE, demande.getStatut());
        assertEquals(AUJOURDHUI, demande.getDateReponse());
        assertThrows(IllegalStateException.class, () -> demande.refuser(SFAX, "Trop tard", AUJOURDHUI));
    }

    @Test
    void lEmetteurNePeutPasRepondre() {
        DemandeCooperation demande = demandeDeTunisVersSfax();

        assertThrows(IllegalStateException.class, () -> demande.accepter(TUNIS, AUJOURDHUI));
        assertEquals(StatutDemande.EN_ATTENTE, demande.getStatut());
    }

    @Test
    void unRefusDemandeUnMotif() {
        DemandeCooperation demande = demandeDeTunisVersSfax();

        assertThrows(IllegalArgumentException.class, () -> demande.refuser(SFAX, "   ", AUJOURDHUI));
        assertEquals(StatutDemande.EN_ATTENTE, demande.getStatut());

        demande.refuser(SFAX, "  Témoin introuvable ", AUJOURDHUI);
        assertEquals(StatutDemande.REFUSEE, demande.getStatut());
        assertEquals("Témoin introuvable", demande.getMotifRefus());
    }

    @Test
    void lesDepartementsSeChoisissentApresLAcceptation() {
        DemandeCooperation demande = demandeDeTunisVersSfax();
        Departement deSfax = departement(SFAX);

        assertThrows(IllegalStateException.class, () -> demande.choisirDepartements(SFAX, Set.of(deSfax)));

        demande.accepter(SFAX, AUJOURDHUI);
        assertThrows(IllegalStateException.class, () -> demande.choisirDepartements(TUNIS, Set.of(deSfax)));
        assertThrows(IllegalArgumentException.class, () -> demande.choisirDepartements(SFAX, Set.of()));
        assertThrows(IllegalArgumentException.class,
                () -> demande.choisirDepartements(SFAX, Set.of(departement(TUNIS))));

        demande.choisirDepartements(SFAX, Set.of(deSfax));
        assertEquals(Set.of(deSfax), demande.getDepartements());
    }

    private static DemandeCooperation demandeAccepteeAvecAffaire(Departement choisi) {
        DemandeCooperation demande = demandeDeTunisVersSfax();
        Affaire affaire = new Affaire();
        affaire.setCommissariatId(TUNIS);
        affaire.setStatut(StatutAffaire.EN_ENQUETE);
        demande.setAffaire(affaire);
        demande.accepter(SFAX, AUJOURDHUI);
        if (choisi != null) {
            demande.choisirDepartements(SFAX, Set.of(choisi));
        }
        return demande;
    }

    @Test
    void lEmetteurTransfereLAffaireAUnDepartementChoisi() {
        Departement choisi = departement(SFAX);
        choisi.setId(30L);
        DemandeCooperation demande = demandeAccepteeAvecAffaire(choisi);

        demande.transfererAffaire(TUNIS, choisi);

        assertEquals(SFAX, demande.getAffaire().getCommissariatId());
        assertEquals(choisi, demande.getAffaire().getDepartement());
        assertEquals(true, demande.estTransferee());
        assertThrows(IllegalStateException.class, () -> demande.transfererAffaire(TUNIS, choisi));
    }

    @Test
    void leTransfertAttendLesDepartementsEtRefuseLeDestinataire() {
        Departement autre = departement(SFAX);
        autre.setId(31L);
        DemandeCooperation sansDepartement = demandeAccepteeAvecAffaire(null);
        assertThrows(IllegalStateException.class, () -> sansDepartement.transfererAffaire(TUNIS, autre));

        Departement choisi = departement(SFAX);
        choisi.setId(30L);
        DemandeCooperation demande = demandeAccepteeAvecAffaire(choisi);
        assertThrows(IllegalStateException.class, () -> demande.transfererAffaire(SFAX, choisi));
        assertThrows(IllegalArgumentException.class, () -> demande.transfererAffaire(TUNIS, autre));
    }
}
