package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.controller.CooperationController;
import tn.fst.spring.copdesk.dto.DemandeResume;
import tn.fst.spring.copdesk.dto.NouvelleDemandeRequest;
import tn.fst.spring.copdesk.dto.ReponseRequest;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.ChefCommissariat;
import tn.fst.spring.copdesk.entity.Commissariat;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.DemandeCooperation;
import tn.fst.spring.copdesk.entity.StatutDemande;
import tn.fst.spring.copdesk.repository.AffaireRepository;
import tn.fst.spring.copdesk.repository.CommissariatRepository;
import tn.fst.spring.copdesk.repository.CompteRepository;
import tn.fst.spring.copdesk.repository.DemandeCooperationRepository;
import tn.fst.spring.copdesk.repository.DepartementRepository;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.IAuditService;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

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
    private IAuditService audit;
    private CooperationController cooperation;

    @BeforeEach
    void setUp() {
        demandes = mock(DemandeCooperationRepository.class);
        commissariats = mock(CommissariatRepository.class);
        affaires = mock(AffaireRepository.class);
        comptes = mock(CompteRepository.class);
        audit = mock(IAuditService.class);
        cooperation = new CooperationController(
                new CooperationServiceImpl(demandes, commissariats, affaires, mock(DepartementRepository.class), audit),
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
            Commissariat commissariat = commissariat(commissariatId);
            commissariat.setChef(chef);
            when(commissariats.findById(commissariatId)).thenReturn(Optional.of(commissariat));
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
        affaire.setCommissariat(commissariat(commissariatId));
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
            assertThat(demande.getInitiateur().getId()).isEqualTo(CHEF_TUNIS);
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
                .isInstanceOf(IllegalStateException.class);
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
                .isInstanceOf(AccessDeniedException.class);
    }
}
