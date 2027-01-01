package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.Implication;
import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.entity.TypePersonne;
import tn.fst.spring.copdesk.repository.AffaireRepository;
import tn.fst.spring.copdesk.repository.ImplicationRepository;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.service.IAffaireService;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IImplicationService;
import org.springframework.test.util.ReflectionTestUtils;
import java.util.Optional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ImplicationServiceTest {

    private ImplicationRepository implications;
    private PersonneRepository personnes;
    private AffaireRepository affaires;
    private IImplicationService service;

    @BeforeEach
    void setUp() {
        implications = mock(ImplicationRepository.class);
        personnes = mock(PersonneRepository.class);
        affaires = mock(AffaireRepository.class);
        service = new ImplicationServiceImpl(implications, personnes, mock(IAffaireService.class), mock(IAuditService.class), affaires);
    }

    @Test
    void lierAcceptePersonneExistanteEtRoleValide() {
        existent(10L, 1L);
        when(implications.existsByAffaire_IdAndPersonne_Id(10L, 1L)).thenReturn(false);
        when(implications.save(any(Implication.class))).thenAnswer(i -> i.getArgument(0));

        Implication lien = service.lier(10L, 1L, "SUSPECT", "  ");

        assertThat(lien.getRole()).isEqualTo(TypePersonne.SUSPECT);
        assertThat(lien.getAffaireId()).isEqualTo(10L);
        assertThat(lien.getPersonneId()).isEqualTo(1L);
    }

    @Test
    void lierRefuseUnRoleInconnu() {
        assertThatThrownBy(() -> service.lier(10L, 1L, "ROLE_INCONNU", null))
                .isInstanceOf(IllegalArgumentException.class);
        verify(implications, never()).save(any());
    }

    @Test
    void lierRefuseUnRoleAbsent() {
        assertThatThrownBy(() -> service.lier(10L, 1L, null, null))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void lierRefuseUnePersonneInexistante() {
        when(personnes.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.lier(10L, 99L, "TEMOIN", null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Personne");
        verify(implications, never()).save(any());
    }

    @Test
    void lierRefuseUnDoublon() {
        existent(10L, 1L);
        when(implications.existsByAffaire_IdAndPersonne_Id(10L, 1L)).thenReturn(true);

        assertThatThrownBy(() -> service.lier(10L, 1L, "TEMOIN", null))
                .isInstanceOf(IllegalStateException.class);
        verify(implications, never()).save(any());
    }

    /** L'affaire et la personne existent dans la base (faux repositories). */
    private void existent(Long affaireId, Long personneId) {
        Affaire affaire = new Affaire();
        affaire.setId(affaireId);
        Personne personne = new Personne("Ben Ali", "Karim", null, null, null);
        ReflectionTestUtils.setField(personne, "id", personneId);
        when(affaires.findById(affaireId)).thenReturn(Optional.of(affaire));
        when(personnes.findById(personneId)).thenReturn(Optional.of(personne));
    }
}
