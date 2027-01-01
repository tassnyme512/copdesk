package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.dto.AffaireDetail;
import tn.fst.spring.copdesk.dto.NouvelleAffaire;
import tn.fst.spring.copdesk.dto.OfficierResume;
import tn.fst.spring.copdesk.entity.ActionAudit;
import tn.fst.spring.copdesk.entity.Affaire;
import tn.fst.spring.copdesk.entity.ChefDepartement;
import tn.fst.spring.copdesk.entity.Commissariat;
import tn.fst.spring.copdesk.entity.Compte;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.Employe;
import tn.fst.spring.copdesk.entity.Officier;
import tn.fst.spring.copdesk.entity.RoleCompte;
import tn.fst.spring.copdesk.entity.StatutAffaire;
import tn.fst.spring.copdesk.repository.AffaireRepository;
import tn.fst.spring.copdesk.repository.DemandeCooperationRepository;
import tn.fst.spring.copdesk.repository.EmployeRepository;
import tn.fst.spring.copdesk.repository.ImplicationRepository;
import tn.fst.spring.copdesk.security.Acces;
import tn.fst.spring.copdesk.service.IAffaireService;
import tn.fst.spring.copdesk.service.IAuditService;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.dao.DataIntegrityViolationException;

class AffaireServiceTest {

    private static final String LOGIN = "moi";

    private AffaireRepository repository;
    private EmployeRepository employes;
    private Acces acces;
    private IAuditService audit;
    private IAffaireService service;

    @BeforeEach
    void setUp() {
        repository = mock(AffaireRepository.class);
        employes = mock(EmployeRepository.class);
        acces = mock(Acces.class);
        audit = mock(IAuditService.class);
        service = new AffaireServiceImpl(repository, employes, mock(ImplicationRepository.class), acces, audit,
                mock(DemandeCooperationRepository.class), mock(EntityManager.class));
    }

    // La liste est triée par la base (Perimetre) ; ici on vérifie la même règle sur une affaire ouverte seule.
    @Test
    void unOfficierVoitSeulementLesAffairesQuiLuiSontConfiees() {
        Employe officier = connecter(new Officier(), 4L, 10L);
        affaire(1L, 10L);
        affaire(2L, 10L).getOfficiers().add(officier);

        assertThat(service.consulter(2L, LOGIN).id()).isEqualTo(2L);
        assertThatThrownBy(() -> service.consulter(1L, LOGIN)).isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void unChefVoitLesAffairesDeSonDepartement() {
        connecter(new ChefDepartement(), 3L, 10L);
        affaire(1L, 10L);
        affaire(3L, 20L);

        assertThat(service.consulter(1L, LOGIN).id()).isEqualTo(1L);
        assertThatThrownBy(() -> service.consulter(3L, LOGIN)).isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void unOfficierNePeutPasOuvrirLAffaireDUnAutre() {
        connecter(new Officier(), 4L, 10L);
        affaire(1L, 10L);

        assertThatThrownBy(() -> service.consulter(1L, LOGIN))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void uneNouvelleAffaireEstOuverteDansLeDepartementDuChef() {
        connecter(new ChefDepartement(), 3L, 10L);

        AffaireDetail affaire = service.creer(new NouvelleAffaire(" Vol "), LOGIN);

        assertThat(affaire.description()).isEqualTo("Vol");
        assertThat(affaire.statut()).isEqualTo(StatutAffaire.OUVERTE);
        assertThat(affaire.departement()).isEqualTo("Département 10");
        verify(audit).enregistrer(any(), anyString());
    }

    @Test
    void leNumeroSuitLeDernierDeLAnnee() {
        connecter(new ChefDepartement(), 3L, 10L);
        String annee = String.valueOf(LocalDate.now().getYear());
        when(repository.dernierNumero(annee)).thenReturn(12);

        assertThat(service.creer(new NouvelleAffaire("Vol"), LOGIN).reference()).isEqualTo("PV-" + annee + "-013");
    }

    @Test
    void unNumeroPrisAuMemeInstantEstRefuse() {
        connecter(new ChefDepartement(), 3L, 10L);
        when(repository.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("double"));

        assertThatThrownBy(() -> service.creer(new NouvelleAffaire("Vol"), LOGIN)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void leChefConfieUneAffairePuisLaRetire() {
        connecter(new ChefDepartement(), 3L, 10L);
        affaire(1L, 10L);
        employe(new Officier(), 4L, 10L);

        assertThat(service.affecter(1L, 4L, LOGIN).officiers()).extracting(OfficierResume::id).containsExactly(4L);
        assertThat(service.retirer(1L, 4L, LOGIN).officiers()).isEmpty();
    }

    @Test
    void unOfficierDUnAutreDepartementEstRefuse() {
        connecter(new ChefDepartement(), 3L, 10L);
        affaire(1L, 10L);
        employe(new Officier(), 4L, 20L);

        assertThatThrownBy(() -> service.affecter(1L, 4L, LOGIN)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void uneAffaireClotureeNePeutPlusEtreAffectee() {
        connecter(new ChefDepartement(), 3L, 10L);
        affaire(1L, 10L).setStatut(StatutAffaire.CLOTUREE);
        employe(new Officier(), 4L, 10L);

        assertThatThrownBy(() -> service.affecter(1L, 4L, LOGIN)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void uneAffaireEnEnquetePeutEtreCloturee() {
        preparerAffaireDUnOfficier(StatutAffaire.EN_ENQUETE);

        assertThat(service.cloturer(1L, LOGIN).statut()).isEqualTo(StatutAffaire.CLOTUREE);
        verify(audit).enregistrer(eq(ActionAudit.AFFAIRE_CLOTUREE), anyString());
    }

    @Test
    void uneAffaireClotureeNePeutPasEtreClotureeDeuxFois() {
        preparerAffaireDUnOfficier(StatutAffaire.CLOTUREE);

        assertThatThrownBy(() -> service.cloturer(1L, LOGIN)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void lOfficierArchiveUneAffaireCloturee() {
        preparerAffaireDUnOfficier(StatutAffaire.CLOTUREE);

        assertThat(service.archiver(1L, LOGIN).statut()).isEqualTo(StatutAffaire.ARCHIVEE);
    }

    @Test
    void leChefArchiveAussiUneAffaireCloturee() {
        connecter(new ChefDepartement(), 3L, 10L);
        affaire(1L, 10L).setStatut(StatutAffaire.CLOTUREE);

        assertThat(service.archiver(1L, LOGIN).statut()).isEqualTo(StatutAffaire.ARCHIVEE);
    }

    @Test
    void uneAffaireOuverteNePeutPasEtreArchivee() {
        preparerAffaireDUnOfficier(StatutAffaire.OUVERTE);

        assertThatThrownBy(() -> service.archiver(1L, LOGIN)).isInstanceOf(IllegalStateException.class);
    }

    private void preparerAffaireDUnOfficier(StatutAffaire statut) {
        Employe officier = connecter(new Officier(), 4L, 10L);
        Affaire affaire = affaire(1L, 10L);
        affaire.setStatut(statut);
        affaire.getOfficiers().add(officier);
    }

    /** Un employé de la base, dans le département indiqué. */
    private Employe employe(Employe employe, Long id, Long departementId) {
        employe.setId(id);
        employe.setDepartement(departement(departementId));
        when(employes.findById(id)).thenReturn(Optional.of(employe));
        return employe;
    }

    private Employe connecter(Employe employe, Long id, Long departementId) {
        Compte compte = new Compte();
        compte.setLogin(LOGIN);
        compte.setRole(employe instanceof Officier ? RoleCompte.OFFICIER : RoleCompte.CHEF_DEPARTEMENT);
        compte.setEmploye(employe(employe, id, departementId));
        when(acces.compte(LOGIN)).thenReturn(compte);
        return employe;
    }

    private static Departement departement(Long id) {
        Departement departement = new Departement();
        departement.setId(id);
        departement.setNom("Département " + id);
        Commissariat commissariat = new Commissariat();
        commissariat.setId(1L);
        commissariat.setNom("Commissariat de Tunis");
        departement.setCommissariat(commissariat);
        return departement;
    }

    /** Une affaire ouverte de la base, créée par l'employé 3. */
    private Affaire affaire(Long id, Long departementId) {
        Affaire affaire = new Affaire();
        affaire.setId(id);
        affaire.setStatut(StatutAffaire.OUVERTE);
        affaire.setDepartement(departement(departementId));
        affaire.setCommissariat(affaire.getDepartement().getCommissariat());
        affaire.setCreateur(employes.findById(3L).orElseGet(() -> employe(new ChefDepartement(), 3L, departementId)));
        when(repository.findById(id)).thenReturn(Optional.of(affaire));
        return affaire;
    }
}
