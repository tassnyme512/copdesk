package com.copdesk.affaires;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.affaires.dto.NouvelleAffaire;
import com.copdesk.affaires.dto.OfficierResume;
import com.copdesk.departements.Departement;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.employes.Officier;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class AffaireServiceTest {

    private AffaireRepository repository;
    private EmployeRepository employes;
    private DepartementRepository departements;
    private UtilisateurConnecte utilisateur;
    private AffaireService service;

    @BeforeEach
    void setUp() {
        repository = mock(AffaireRepository.class);
        employes = mock(EmployeRepository.class);
        departements = mock(DepartementRepository.class);
        utilisateur = mock(UtilisateurConnecte.class);
        service = new AffaireService(repository, employes, departements, utilisateur);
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

    @Test
    void unOfficierNePeutPasOuvrirLAffaireDUnAutre() {
        connecter(new Officier(), 4L);
        when(repository.existsById(1L)).thenReturn(true);
        when(repository.findByOfficiers_Id(eq(4L), any())).thenReturn(List.of(affaire(2L)));

        assertThatThrownBy(() -> service.consulter(1L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("403");
    }

    @Test
    void uneNouvelleAffaireEstOuverteDansLeDepartementDuChef() {
        ChefDepartement chef = new ChefDepartement();
        connecter(chef, 3L);
        Departement departement = new Departement();
        departement.setNom("Police judiciaire");
        when(departements.findByChefDepartement_Id(3L)).thenReturn(Optional.of(departement));
        when(employes.findById(3L)).thenReturn(Optional.of(chef));
        when(repository.save(any(Affaire.class))).thenAnswer(appel -> appel.getArgument(0));

        AffaireDetail affaire = service.creer(new NouvelleAffaire(" PV-2026-050 ", "Vol"));

        assertThat(affaire.reference()).isEqualTo("PV-2026-050");
        assertThat(affaire.statut()).isEqualTo(StatutAffaire.OUVERTE);
        assertThat(affaire.departement()).isEqualTo("Police judiciaire");
    }

    @Test
    void uneReferenceDejaUtiliseeEstRefusee() {
        connecter(new ChefDepartement(), 3L);
        when(departements.findByChefDepartement_Id(3L)).thenReturn(Optional.of(new Departement()));
        when(repository.existsByReference("PV-2026-001")).thenReturn(true);

        assertThatThrownBy(() -> service.creer(new NouvelleAffaire("PV-2026-001", "Vol")))
                .hasMessageContaining("409");
    }

    @Test
    void leChefConfieUneAffaireAUnOfficierDeSonDepartement() {
        Officier officier = preparerAffectation(10L);

        AffaireDetail affaire = service.affecter(1L, officier.getId());

        assertThat(affaire.officiers()).extracting(OfficierResume::id).containsExactly(4L);
    }

    @Test
    void unOfficierDUnAutreDepartementEstRefuse() {
        Officier officier = preparerAffectation(20L);

        assertThatThrownBy(() -> service.affecter(1L, officier.getId())).hasMessageContaining("400");
    }

    @Test
    void uneAffaireEnEnquetePeutEtreCloturee() {
        preparerAffaireDUnOfficier(StatutAffaire.EN_ENQUETE);

        assertThat(service.cloturer(1L).statut()).isEqualTo(StatutAffaire.CLOTUREE);
    }

    @Test
    void uneAffaireClotureeNePeutPasEtreClotureeDeuxFois() {
        preparerAffaireDUnOfficier(StatutAffaire.CLOTUREE);

        assertThatThrownBy(() -> service.cloturer(1L)).hasMessageContaining("409");
    }

    @Test
    void uneAffaireClotureeNePeutPlusEtreModifiee() {
        Affaire affaire = affaire(1L);
        affaire.setStatut(StatutAffaire.CLOTUREE);

        assertThatThrownBy(() -> service.verifierNonCloturee(affaire)).hasMessageContaining("409");
    }

    @Test
    void uneAffaireClotureePeutEtreArchivee() {
        preparerAffaireDUnOfficier(StatutAffaire.CLOTUREE);

        assertThat(service.archiver(1L).statut()).isEqualTo(StatutAffaire.ARCHIVEE);
    }

    @Test
    void uneAffaireOuverteNePeutPasEtreArchivee() {
        preparerAffaireDUnOfficier(StatutAffaire.OUVERTE);

        assertThatThrownBy(() -> service.archiver(1L)).hasMessageContaining("409");
    }

    private void preparerAffaireDUnOfficier(StatutAffaire statut) {
        connecter(new Officier(), 4L);
        Affaire affaire = affaire(1L);
        affaire.setStatut(statut);
        affaire.setCreateurId(3L);
        when(repository.existsById(1L)).thenReturn(true);
        when(repository.findByOfficiers_Id(eq(4L), any())).thenReturn(List.of(affaire));
        when(repository.save(affaire)).thenReturn(affaire);
        when(employes.findById(3L)).thenReturn(Optional.of(new ChefDepartement()));
    }

    /** Un chef, son affaire dans le département 10, et un officier du département indiqué. */
    private Officier preparerAffectation(Long departementOfficier) {
        ChefDepartement chef = new ChefDepartement();
        connecter(chef, 3L);
        Affaire affaire = affaire(1L);
        affaire.setCreateurId(3L);
        affaire.setDepartement(departement(10L));
        Officier officier = new Officier();
        officier.setId(4L);
        officier.setDepartement(departement(departementOfficier));

        when(repository.existsById(1L)).thenReturn(true);
        when(repository.findByDepartement_ChefDepartement_Id(eq(3L), any())).thenReturn(List.of(affaire));
        when(repository.save(affaire)).thenReturn(affaire);
        when(employes.findById(3L)).thenReturn(Optional.of(chef));
        when(employes.findById(4L)).thenReturn(Optional.of(officier));
        return officier;
    }

    private static Departement departement(Long id) {
        Departement departement = new Departement();
        departement.setId(id);
        return departement;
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
