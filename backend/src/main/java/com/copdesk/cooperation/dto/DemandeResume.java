package com.copdesk.cooperation.dto;

import com.copdesk.cooperation.DemandeCooperation;
import com.copdesk.cooperation.StatutDemande;
import com.copdesk.departements.Departement;
import java.time.LocalDate;
import java.util.List;

/**
 * Ce que l'API renvoie pour une demande, vue depuis un commissariat.
 *
 * @param sens « ENVOYEE » ou « RECUE » pour le commissariat qui regarde
 * @param commissariat l'autre commissariat : le destinataire d'une demande envoyée, l'émetteur d'une demande reçue
 */
public record DemandeResume(
        Long id,
        String reference,
        String sens,
        String commissariat,
        String affaire,
        String motif,
        String motifRefus,
        LocalDate dateDemande,
        LocalDate dateReponse,
        StatutDemande statut,
        List<String> departements) {

    public static DemandeResume depuis(DemandeCooperation demande, Long commissariatId) {
        boolean envoyee = demande.estEnvoyeePar(commissariatId);
        return new DemandeResume(
                demande.getId(),
                demande.getReference(),
                envoyee ? "ENVOYEE" : "RECUE",
                envoyee
                        ? demande.getCommissariatDestinataire().getNom()
                        : demande.getCommissariatEmetteur().getNom(),
                demande.getAffaire().getReference(),
                demande.getMotif(),
                demande.getMotifRefus(),
                demande.getDateDemande(),
                demande.getDateReponse(),
                demande.getStatut(),
                demande.getDepartements().stream().map(Departement::getNom).sorted().toList());
    }
}
