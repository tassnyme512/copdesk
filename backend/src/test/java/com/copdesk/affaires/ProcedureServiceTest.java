package com.copdesk.affaires;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.copdesk.affaires.dto.NouvelleProcedure;
import com.copdesk.affaires.dto.ProcedureResume;
import com.copdesk.employes.Officier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ProcedureServiceTest {

    private ProcedureRepository repository;
    private Affaire affaire;
    private ProcedureService service;

    @BeforeEach
    void setUp() {
        repository = mock(ProcedureRepository.class);
        when(repository.save(any(Procedure.class))).thenAnswer(appel -> appel.getArgument(0));

        affaire = new Affaire();
        affaire.setId(1L);
        affaire.setStatut(StatutAffaire.OUVERTE);
        AffaireService affaires = mock(AffaireService.class);
        when(affaires.trouver(1L)).thenReturn(affaire);

        Officier karim = new Officier();
        karim.setPrenom("Karim");
        karim.setNom("Jaziri");
        UtilisateurConnecte utilisateur = mock(UtilisateurConnecte.class);
        when(utilisateur.employe()).thenReturn(karim);

        service = new ProcedureService(repository, affaires, utilisateur);
    }

    @Test
    void laDateEtLAuteurDUnePlainteSontRemplisParLeServeur() {
        ProcedureResume plainte = service.enregistrer(1L, demande(TypeProcedure.PLAINTE));

        assertThat(plainte.officier()).isEqualTo("Karim Jaziri");
        assertThat(plainte.dateProcedure()).isNotNull();
    }

    @Test
    void lePremierRapportFaitPasserLAffaireEnEnquete() {
        service.enregistrer(1L, demande(TypeProcedure.ENQUETE));

        assertThat(affaire.getStatut()).isEqualTo(StatutAffaire.EN_ENQUETE);
    }

    @Test
    void unePlainteNeChangePasLeStatut() {
        service.enregistrer(1L, demande(TypeProcedure.PLAINTE));

        assertThat(affaire.getStatut()).isEqualTo(StatutAffaire.OUVERTE);
    }

    private static NouvelleProcedure demande(TypeProcedure type) {
        return new NouvelleProcedure(type, "Texte");
    }
}
