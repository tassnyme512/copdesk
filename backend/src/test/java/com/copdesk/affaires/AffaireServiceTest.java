package com.copdesk.affaires;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.Employe;
import com.copdesk.employes.Officier;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class AffaireServiceTest {

    private AffaireRepository repository;
    private UtilisateurConnecte utilisateur;
    private AffaireService service;

    @BeforeEach
    void setUp() {
        repository = mock(AffaireRepository.class);
        utilisateur = mock(UtilisateurConnecte.class);
        service = new AffaireService(repository, utilisateur);
    }

    @Test
    void unOfficierVoitSeulementLesAffairesQuiLuiSontConfiees() {
        connecter(new Officier(), 4L);
        when(repository.findByOfficiers_Id(eq(4L), any())).thenReturn(List.of(affaire(2L)));

        assertThat(service.lister()).extracting(AffaireResume::id).containsExactly(2L);
    }

    @Test
    void unChefVoitLesAffairesDeSonDepartement() {
        connecter(new ChefDepartement(), 3L);
        when(repository.findByDepartement_ChefDepartement_Id(eq(3L), any()))
                .thenReturn(List.of(affaire(1L), affaire(2L)));

        assertThat(service.lister()).extracting(AffaireResume::id).containsExactly(1L, 2L);
    }

    private void connecter(Employe employe, Long id) {
        employe.setId(id);
        when(utilisateur.employe()).thenReturn(employe);
    }

    private static Affaire affaire(Long id) {
        Affaire affaire = new Affaire();
        affaire.setId(id);
        affaire.setStatut(StatutAffaire.OUVERTE);
        return affaire;
    }
}
