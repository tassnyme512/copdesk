package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.DemandeCooperation;
import tn.fst.spring.copdesk.entity.Departement;
import tn.fst.spring.copdesk.entity.StatutDemande;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

/**
 * Ce que l'API renvoie pour une demande, vue depuis un commissariat.
 *
 * @param sens « ENVOYEE » ou « RECUE » pour le commissariat qui regarde
 * @param commissariat l'autre commissariat : le destinataire d'une demande envoyée, l'émetteur d'une demande reçue
 * @param departementsImpliques les départements choisis par le destinataire, pour le transfert
 * @param transferee vrai quand l'affaire est passée au commissariat destinataire
 */
public record DemandeResume(
        Long id,
        String reference,
        String sens,
        String commissariat,
        Long affaireId,
        String affaire,
        String motif,
        String motifRefus,
        LocalDate dateDemande,
        LocalDate dateReponse,
        StatutDemande statut,
        List<String> departements,
        List<Choix> departementsImpliques,
        boolean transferee) {

    public static DemandeResume depuis(DemandeCooperation demande, Long commissariatId) {
        boolean envoyee = demande.estEnvoyeePar(commissariatId);
        return new DemandeResume(
                demande.getId(),
                demande.getReference(),
                envoyee ? "ENVOYEE" : "RECUE",
                envoyee
                        ? demande.getCommissariatDestinataire().getNom()
                        : demande.getCommissariatEmetteur().getNom(),
                demande.getAffaire().getId(),
                demande.getAffaire().getReference(),
                demande.getMotif(),
                demande.getMotifRefus(),
                demande.getDateDemande(),
                demande.getDateReponse(),
                demande.getStatut(),
                demande.getDepartements().stream().map(Departement::getNom).sorted().toList(),
                demande.getDepartements().stream()
                        .sorted(Comparator.comparing(Departement::getNom))
                        .map(d -> new Choix(d.getId(), d.getNom()))
                        .toList(),
                demande.estTransferee());
    }
}
