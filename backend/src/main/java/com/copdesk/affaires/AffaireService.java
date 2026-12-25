package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireDetail;
import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.affaires.dto.NouvelleAffaire;
import com.copdesk.departements.Departement;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.employes.ChefCommissariat;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.Employe;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.employes.Officier;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AffaireService {

    /** Les plus récentes en premier. */
    private static final Sort RECENTES = Sort.by("dateCreation", "id").descending();

    private final AffaireRepository repository;
    private final EmployeRepository employes;
    private final DepartementRepository departements;
    private final UtilisateurConnecte utilisateur;

    public AffaireService(
            AffaireRepository repository,
            EmployeRepository employes,
            DepartementRepository departements,
            UtilisateurConnecte utilisateur) {
        this.repository = repository;
        this.employes = employes;
        this.departements = departements;
        this.utilisateur = utilisateur;
    }

    /** Les affaires que l'utilisateur connecté a le droit de voir. */
    public List<AffaireResume> lister() {
        return affairesDe(utilisateur.employe()).stream()
                .map(AffaireResume::depuis)
                .toList();
    }

    public AffaireDetail consulter(Long id) {
        return versDetail(trouver(id));
    }

    /** Le chef crée une affaire « Ouverte » dans le département qu'il dirige. */
    public AffaireDetail creer(NouvelleAffaire demande) {
        Employe chef = utilisateur.employe();
        Departement departement = departements.findByChefDepartement_Id(chef.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Vous ne dirigez aucun département."));

        String reference = demande.reference().trim();
        if (repository.existsByReference(reference)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette référence existe déjà.");
        }

        Affaire affaire = new Affaire();
        affaire.setReference(reference);
        affaire.setDescription(demande.description().trim());
        affaire.setDateCreation(LocalDate.now());
        affaire.setStatut(StatutAffaire.OUVERTE);
        affaire.setCommissariatId(departement.getCommissariatId());
        affaire.setCreateurId(chef.getId());
        affaire.setDepartement(departement);
        return versDetail(repository.save(affaire));
    }

    /** Le chef confie une affaire à un officier de son département. */
    @Transactional
    public AffaireDetail affecter(Long id, Long officierId) {
        Affaire affaire = trouver(id);
        verifierNonCloturee(affaire);
        Employe employe = employes.findById(officierId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officier introuvable."));

        if (!(employe instanceof Officier officier)
                || officier.getDepartement() == null
                || !officier.getDepartement().getId().equals(affaire.getDepartement().getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Choisissez un officier de votre département.");
        }

        affaire.getOfficiers().add(officier);
        return versDetail(repository.save(affaire));
    }

    /** L'officier clôture une affaire « En enquête ». */
    @Transactional
    public AffaireDetail cloturer(Long id) {
        return changerStatut(id, StatutAffaire.EN_ENQUETE, StatutAffaire.CLOTUREE);
    }

    /** L'officier archive une affaire « Clôturée ». Rien n'est supprimé. */
    @Transactional
    public AffaireDetail archiver(Long id) {
        return changerStatut(id, StatutAffaire.CLOTUREE, StatutAffaire.ARCHIVEE);
    }

    /** Passe au statut suivant, seulement si l'affaire est au statut attendu : sinon, erreur 409. */
    private AffaireDetail changerStatut(Long id, StatutAffaire attendu, StatutAffaire suivant) {
        Affaire affaire = trouver(id);
        if (affaire.getStatut() != attendu) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Le statut de l'affaire doit être " + attendu + ".");
        }
        affaire.setStatut(suivant);
        return versDetail(repository.save(affaire));
    }

    /** Une affaire clôturée ou archivée ne peut plus être modifiée. */
    void verifierNonCloturee(Affaire affaire) {
        if (affaire.getStatut() == StatutAffaire.CLOTUREE || affaire.getStatut() == StatutAffaire.ARCHIVEE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette affaire est clôturée.");
        }
    }

    /** Une affaire, si l'utilisateur a le droit de la voir : 404 si elle n'existe pas, 403 si elle n'est pas à lui. */
    Affaire trouver(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Affaire introuvable.");
        }
        return affairesDe(utilisateur.employe()).stream()
                .filter(affaire -> affaire.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Vous n'avez pas accès à cette affaire."));
    }

    private AffaireDetail versDetail(Affaire affaire) {
        return AffaireDetail.depuis(affaire, employes.findById(affaire.getCreateurId()).orElseThrow());
    }

    /** La seule règle qui dit qui voit quoi. */
    private List<Affaire> affairesDe(Employe employe) {
        if (employe instanceof Officier) {
            return repository.findByOfficiers_Id(employe.getId(), RECENTES);
        }
        if (employe instanceof ChefDepartement) {
            return repository.findByDepartement_ChefDepartement_Id(employe.getId(), RECENTES);
        }
        if (employe instanceof ChefCommissariat) {
            return repository.duCommissariatDirigePar(employe.getId());
        }
        return repository.findAll(RECENTES); // administrateur
    }
}
