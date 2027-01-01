package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.repository.ImplicationRepository.PersonneLieeLigne;
import tn.fst.spring.copdesk.dto.NouvelleProcedure;
import tn.fst.spring.copdesk.dto.ProcedureResume;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.Officier;
import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.entity.Procedure;
import tn.fst.spring.copdesk.entity.StatutAffaire;
import tn.fst.spring.copdesk.entity.TypeProcedure;
import tn.fst.spring.copdesk.repository.ImplicationRepository;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.repository.ProcedureRepository;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.IAffaireService;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IProcedureService;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ProcedureServiceTest {

    private ProcedureRepository repository;
    private PersonneRepository personnes;
    private ImplicationRepository implications;
    private Affaire affaire;
    private IProcedureService service;

    @BeforeEach
    void setUp() {
        repository = mock(ProcedureRepository.class);
        when(repository.save(any(Procedure.class))).thenAnswer(appel -> appel.getArgument(0));

        personnes = mock(PersonneRepository.class);
        affaire = new Affaire();
        affaire.setId(1L);
        affaire.setStatut(StatutAffaire.OUVERTE);
        Officier karim = new Officier();
        karim.setPrenom("Karim");
        karim.setNom("Jaziri");
        Compte compte = new Compte();
        compte.setEmploye(karim);
        Acces acces = mock(Acces.class);
        when(acces.compte("moi")).thenReturn(compte);
        IAffaireService affaires = mock(IAffaireService.class);
        when(affaires.trouverPourLOfficier(1L, compte)).thenReturn(affaire);

        implications = mock(ImplicationRepository.class);
        service = new ProcedureServiceImpl(
                repository, personnes, implications, affaires, acces, mock(IAuditService.class));
    }

    @Test
    void uneAffaireClotureeRefuseLesProcedures() {
        affaire.setStatut(StatutAffaire.CLOTUREE);

        assertThatThrownBy(() -> service.enregistrer(1L, demande(TypeProcedure.PLAINTE), "moi"))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void laDateEtLAuteurDUnePlainteSontRemplisParLeServeur() {
        ProcedureResume plainte = service.enregistrer(1L, demande(TypeProcedure.PLAINTE), "moi");

        assertThat(plainte.officier()).isEqualTo("Karim Jaziri");
        assertThat(plainte.dateProcedure()).isNotNull();
    }

    @Test
    void lePremierRapportFaitPasserLAffaireEnEnquete() {
        service.enregistrer(1L, demande(TypeProcedure.ENQUETE), "moi");

        assertThat(affaire.getStatut()).isEqualTo(StatutAffaire.EN_ENQUETE);
    }

    @Test
    void unePlainteNeChangePasLeStatut() {
        service.enregistrer(1L, demande(TypeProcedure.PLAINTE), "moi");

        assertThat(affaire.getStatut()).isEqualTo(StatutAffaire.OUVERTE);
    }

    @Test
    void uneArrestationEstLieeAuSuspect() {
        List<PersonneLieeLigne> liees = List.of(personne(7L, "SUSPECT"));
        when(implications.trouverPersonnesDe(1L)).thenReturn(liees);
        when(personnes.findById(7L)).thenReturn(Optional.of(new Personne("Jlassi", "Karim", null, null, null)));

        ProcedureResume arrestation =
                service.enregistrer(1L, new NouvelleProcedure(TypeProcedure.ARRESTATION, "Texte", 7L), "moi");

        assertThat(arrestation.personne()).isEqualTo("Karim Jlassi");
    }

    @Test
    void onNePeutPasArreterUnTemoinNiPersonne() {
        List<PersonneLieeLigne> liees = List.of(personne(8L, "TEMOIN"));
        when(implications.trouverPersonnesDe(1L)).thenReturn(liees);

        assertThatThrownBy(() -> service.enregistrer(
                1L, new NouvelleProcedure(TypeProcedure.ARRESTATION, "Texte", 8L), "moi")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.enregistrer(1L, demande(TypeProcedure.ARRESTATION), "moi"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private static PersonneLieeLigne personne(Long id, String role) {
        PersonneLieeLigne personne = mock(PersonneLieeLigne.class);
        when(personne.getId()).thenReturn(id);
        when(personne.getRole()).thenReturn(role);
        return personne;
    }

    private static NouvelleProcedure demande(TypeProcedure type) {
        return new NouvelleProcedure(type, "Texte", null);
    }
}
