package com.copdesk.cooperation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.copdesk.affaires.Affaire;
import com.copdesk.affaires.AffaireRepository;
import com.copdesk.audit.ActionAudit;
import com.copdesk.audit.AuditService;
import com.copdesk.auth.Acces;
import com.copdesk.commissariats.Commissariat;
import com.copdesk.commissariats.CommissariatRepository;
import com.copdesk.comptes.Compte;
import com.copdesk.comptes.CompteRepository;
import com.copdesk.cooperation.dto.DemandeResume;
import com.copdesk.cooperation.dto.NouvelleDemandeRequest;
import com.copdesk.cooperation.dto.ReponseRequest;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.employes.ChefCommissariat;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

/** Chaque chef n'agit que pour son propre commissariat, trouvé à partir de son login. */
class CooperationTest {

    private static final Long TUNIS = 1L;
    private static final Long SFAX = 2L;
    private static final Long CHEF_TUNIS = 11L;
    private static final Long CHEF_SFAX = 12L;

    private DemandeCooperationRepository demandes;
    private CommissariatRepository commissariats;
    private AffaireRepository affaires;
    private CompteRepository comptes;
    private AuditService audit;
    private CooperationController cooperation;

    @BeforeEach
    void setUp() {
        demandes = mock(DemandeCooperationRepository.class);
        commissariats = mock(CommissariatRepository.class);
        affaires = mock(AffaireRepository.class);
        comptes = mock(CompteRepository.class);
        audit = mock(AuditService.class);
        cooperation = new CooperationController(
                new CooperationService(demandes, commissariats, affaires, mock(DepartementRepository.class), audit),
                new Acces(comptes, commissariats));
        connecter("CC-001", CHEF_TUNIS, TUNIS);
        connecter("CC-002", CHEF_SFAX, SFAX);
    }

    private void connecter(String login, Long employeId, Long commissariatId) {
        ChefCommissariat chef = new ChefCommissariat();
        chef.setId(employeId);
        Compte compte = new Compte();
        compte.setEmploye(chef);
        when(comptes.findByLogin(login)).thenReturn(Optional.of(compte));
        when(commissariats.idDirigePar(employeId)).thenReturn(Optional.ofNullable(commissariatId));
        if (commissariatId != null) {
            when(commissariats.findById(commissariatId)).thenReturn(Optional.of(commissariat(commissariatId)));
            when(demandes.chefDuCommissariat(commissariatId)).thenReturn(Optional.of(employeId));
        }
    }

    private static Authentication connexion(String login) {
        return new UsernamePasswordAuthenticationToken(login, null);
    }

    private static Commissariat commissariat(Long id) {
        Commissariat commissariat = new Commissariat();
        commissariat.setId(id);
        commissariat.setNom("Commissariat " + id);
        return commissariat;
    }

    private static Affaire affaire(Long commissariatId) {
        Affaire affaire = new Affaire();
        affaire.setCommissariatId(commissariatId);
        return affaire;
    }

    private DemandeCooperation demandeDeTunisVersSfax() {
        DemandeCooperation demande = new DemandeCooperation();
        demande.setId(7L);
        demande.setDateDemande(LocalDate.of(2026, 12, 3));
        demande.setCommissariatEmetteur(commissariat(TUNIS));
        demande.setCommissariatDestinataire(commissariat(SFAX));
        demande.setAffaire(affaire(TUNIS));
        when(demandes.findById(7L)).thenReturn(Optional.of(demande));
        return demande;
    }

    @Test
    void laDemandeEstSigneeParLeChefConnecte() {
        when(affaires.findById(5L)).thenReturn(Optional.of(affaire(TUNIS)));
        when(demandes.save(any(DemandeCooperation.class))).thenAnswer(i -> {
            DemandeCooperation demande = i.getArgument(0);
            assertThat(demande.getInitiateurId()).isEqualTo(CHEF_TUNIS);
            assertThat(demande.estEnvoyeePar(TUNIS)).isTrue();
            return demande;
        });

        DemandeResume resume = cooperation.envoyer(
                connexion("CC-001"), new NouvelleDemandeRequest(SFAX, 5L, "Témoin à entendre"));

        assertThat(resume.sens()).isEqualTo("ENVOYEE");
        verify(audit).enregistrer(eq(ActionAudit.DEMANDE_ENVOYEE), anyString());
    }

    @Test
    void lEmetteurNePeutPasRepondreASaPropreDemande() {
        DemandeCooperation demande = demandeDeTunisVersSfax();

        assertThatThrownBy(() -> cooperation.repondre(
                        7L, connexion("CC-001"), new ReponseRequest(true, null)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("409");
        assertThat(demande.getStatut()).isEqualTo(StatutDemande.EN_ATTENTE);
        verify(audit, never()).enregistrer(anyString(), anyString());
    }

    @Test
    void leDestinataireRepondEtLActionEstJournalisee() {
        DemandeCooperation demande = demandeDeTunisVersSfax();

        cooperation.repondre(7L, connexion("CC-002"), new ReponseRequest(false, "Effectif insuffisant"));

        assertThat(demande.getStatut()).isEqualTo(StatutDemande.REFUSEE);
        verify(audit).enregistrer(eq(ActionAudit.DEMANDE_REFUSEE), anyString());
    }

    @Test
    void unCompteSansCommissariatEstRefuse() {
        connecter("CC-009", 19L, null);

        assertThatThrownBy(() -> cooperation.lister(connexion("CC-009")))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("403");
    }
}
