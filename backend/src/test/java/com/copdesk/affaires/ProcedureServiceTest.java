package com.copdesk.affaires;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.copdesk.affaires.dto.NouvelleProcedure;
import com.copdesk.affaires.dto.PersonneAffaire;
import com.copdesk.affaires.dto.ProcedureResume;
import com.copdesk.employes.Officier;
import com.copdesk.personnes.Personne;
import com.copdesk.personnes.PersonneRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ProcedureServiceTest {

    private ProcedureRepository repository;
    private PersonneRepository personnes;
    private Affaire affaire;
    private ProcedureService service;

    @BeforeEach
    void setUp() {
        repository = mock(ProcedureRepository.class);
        when(repository.save(any(Procedure.class))).thenAnswer(appel -> appel.getArgument(0));

        personnes = mock(PersonneRepository.class);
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

        service = new ProcedureService(repository, personnes, affaires, utilisateur);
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

    @Test
    void uneArrestationEstLieeAuSuspect() {
        List<PersonneAffaire> liees = List.of(personne(7L, "SUSPECT"));
        when(repository.personnesDe(1L)).thenReturn(liees);
        when(personnes.findById(7L)).thenReturn(Optional.of(new Personne("Jlassi", "Karim", null, null, null)));

        ProcedureResume arrestation =
                service.enregistrer(1L, new NouvelleProcedure(TypeProcedure.ARRESTATION, "Texte", 7L));

        assertThat(arrestation.personne()).isEqualTo("Karim Jlassi");
    }

    @Test
    void onNePeutPasArreterUnTemoinNiPersonne() {
        List<PersonneAffaire> liees = List.of(personne(8L, "TEMOIN"));
        when(repository.personnesDe(1L)).thenReturn(liees);

        assertThatThrownBy(() -> service.enregistrer(
                1L, new NouvelleProcedure(TypeProcedure.ARRESTATION, "Texte", 8L))).hasMessageContaining("400");
        assertThatThrownBy(() -> service.enregistrer(1L, demande(TypeProcedure.ARRESTATION)))
                .hasMessageContaining("400");
    }

    private static PersonneAffaire personne(Long id, String role) {
        PersonneAffaire personne = mock(PersonneAffaire.class);
        when(personne.getId()).thenReturn(id);
        when(personne.getRole()).thenReturn(role);
        return personne;
    }

    private static NouvelleProcedure demande(TypeProcedure type) {
        return new NouvelleProcedure(type, "Texte", null);
    }
}
