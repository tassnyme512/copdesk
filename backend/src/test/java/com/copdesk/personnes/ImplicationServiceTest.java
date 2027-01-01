package com.copdesk.personnes;

import com.copdesk.audit.IAuditService;
import com.copdesk.affaires.IAffaireService;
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
    private IImplicationService service;

    @BeforeEach
    void setUp() {
        implications = mock(ImplicationRepository.class);
        personnes = mock(PersonneRepository.class);
        service = new ImplicationServiceImpl(implications, personnes, mock(IAffaireService.class), mock(IAuditService.class));
    }

    @Test
    void lierAcceptePersonneExistanteEtRoleValide() {
        when(personnes.existsById(1L)).thenReturn(true);
        when(implications.existsByAffaireIdAndPersonneId(10L, 1L)).thenReturn(false);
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
        when(personnes.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.lier(10L, 99L, "TEMOIN", null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Personne");
        verify(implications, never()).save(any());
    }

    @Test
    void lierRefuseUnDoublon() {
        when(personnes.existsById(1L)).thenReturn(true);
        when(implications.existsByAffaireIdAndPersonneId(10L, 1L)).thenReturn(true);

        assertThatThrownBy(() -> service.lier(10L, 1L, "TEMOIN", null))
                .isInstanceOf(IllegalStateException.class);
        verify(implications, never()).save(any());
    }
}
