package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.entity.Personne;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.IAuditService;
import tn.fst.spring.copdesk.service.IPersonneService;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class PersonneServiceTest {

    private PersonneRepository repository;
    private IPersonneService service;

    @BeforeEach
    void setUp() {
        repository = mock(PersonneRepository.class);
        service = new PersonneServiceImpl(repository, mock(Acces.class), mock(IAuditService.class));
    }

    @Test
    void creerEnregistreUnCinEtUneAdresseVidesCommeNull() {
        when(repository.save(any(Personne.class))).thenAnswer(i -> i.getArgument(0));

        service.creer("Jlassi", "Karim", "   ", "+216 20 145 678", "");

        ArgumentCaptor<Personne> captor = ArgumentCaptor.forClass(Personne.class);
        verify(repository).save(captor.capture());
        assertThat(captor.getValue().getCin()).isNull();
        assertThat(captor.getValue().getAdresse()).isNull();
    }

    @Test
    void creerNettoieLesEspacesDuNomEtDuPrenom() {
        when(repository.save(any(Personne.class))).thenAnswer(i -> i.getArgument(0));

        service.creer("  Jlassi ", " Karim  ", "09876543", null, null);

        ArgumentCaptor<Personne> captor = ArgumentCaptor.forClass(Personne.class);
        verify(repository).save(captor.capture());
        assertThat(captor.getValue().getNom()).isEqualTo("Jlassi");
        assertThat(captor.getValue().getPrenom()).isEqualTo("Karim");
    }

    @Test
    void rechercherSansTermeRenvoieToutesLesPersonnes() {
        List<Personne> toutes = List.of(new Personne("Jlassi", "Karim", null, null, null));
        when(repository.findAll()).thenReturn(toutes);

        assertThat(service.rechercher(null)).isEqualTo(toutes);
        assertThat(service.rechercher("   ")).isEqualTo(toutes);
    }

    @Test
    void cinDejaUtiliseNeInterrogePasLaBasePourUnCinVide() {
        assertThat(service.cinDejaUtilise("  ", null)).isFalse();
        verify(repository, never()).existsByCin(any());
    }
}