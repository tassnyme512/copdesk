package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireResume;
import com.copdesk.employes.ChefCommissariat;
import com.copdesk.employes.ChefDepartement;
import com.copdesk.employes.Employe;
import com.copdesk.employes.Officier;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class AffaireService {

    /** Les plus récentes en premier. */
    private static final Sort RECENTES = Sort.by("dateCreation", "id").descending();

    private final AffaireRepository repository;
    private final UtilisateurConnecte utilisateur;

    public AffaireService(AffaireRepository repository, UtilisateurConnecte utilisateur) {
        this.repository = repository;
        this.utilisateur = utilisateur;
    }

    /** Les affaires que l'utilisateur connecté a le droit de voir. */
    public List<AffaireResume> lister() {
        return affairesDe(utilisateur.employe()).stream()
                .map(AffaireResume::depuis)
                .toList();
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
