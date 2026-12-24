package com.copdesk.departements;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.copdesk.employes.ChefCommissariat;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.Officier;
import org.junit.jupiter.api.Test;

class DepartementTest {

    @Test
    void deplacerEmployeMetAJourLesDeuxDepartements() {
        Departement premier = new Departement();
        Departement second = new Departement();
        Officier employe = new Officier();

        premier.ajouterEmploye(employe);
        second.ajouterEmploye(employe);

        assertEquals(0, premier.listeEmployes().size());
        assertEquals(1, second.listeEmployes().size());
        assertEquals(second, employe.getDepartement());

        second.retirerEmploye(employe);

        assertEquals(0, second.listeEmployes().size());
        assertNull(employe.getDepartement());
    }

    @Test
    void designerUnNouveauChefRemplaceLePrecedent() {
        Departement departement = new Departement();
        departement.setId(1L);
        ChefDepartement ancienChef = new ChefDepartement();
        ancienChef.setId(10L);
        ancienChef.setFonction("Chef de département");
        ancienChef.setDateNomination(java.time.LocalDate.of(2024, 1, 1));
        ChefDepartement nouveauChef = new ChefDepartement();
        nouveauChef.setId(11L);
        assertNull(nouveauChef.getDateNomination());
        departement.ajouterEmploye(ancienChef);
        departement.ajouterEmploye(nouveauChef);
        departement.setChefDepartement(ancienChef);

        ChefCommissariat.designerChefDepartement(departement, nouveauChef);

        assertEquals(nouveauChef, departement.getChefDepartement());
        assertNull(ancienChef.getFonction());
        assertNull(ancienChef.getDateNomination());
        assertEquals("Chef de département", nouveauChef.getFonction());
        assertNotNull(nouveauChef.getDateNomination());
    }

    @Test
    void seulUnChefDeDepartementPeutEtreDesigne() {
        Departement departement = new Departement();
        departement.setId(1L);
        Officier officier = new Officier();
        officier.setId(12L);
        departement.ajouterEmploye(officier);

        assertThrows(
                IllegalArgumentException.class,
                () -> ChefCommissariat.designerChefDepartement(departement, officier)
        );
    }

    @Test
    void leChefDoitAppartenirAuDepartementDesigne() {
        Departement departement = new Departement();
        departement.setId(1L);
        Departement autreDepartement = new Departement();
        autreDepartement.setId(2L);
        ChefDepartement chef = new ChefDepartement();
        chef.setId(13L);
        autreDepartement.ajouterEmploye(chef);

        assertThrows(
                IllegalArgumentException.class,
                () -> ChefCommissariat.designerChefDepartement(departement, chef)
        );
    }
}
