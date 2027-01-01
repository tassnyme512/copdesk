package com.copdesk.cooperation;

import com.copdesk.cooperation.dto.Choix;
import com.copdesk.cooperation.dto.DemandeResume;
import com.copdesk.cooperation.dto.NouvelleDemandeRequest;
import com.copdesk.cooperation.dto.ReponseRequest;
import java.util.List;

/**
 * Demandes de coopération (tâches 5.7 à 5.10).
 *
 * <p>{@code commissariatId} = le commissariat du chef connecté, lu dans son compte par le contrôleur.
 */
public interface ICooperationService {

    /** 5.7 : les demandes envoyées et reçues par un commissariat. */
    List<DemandeResume> lister(Long commissariatId);

    List<Choix> commissariats();

    List<Choix> affairesDuCommissariat(Long commissariatId);

    List<Choix> departementsDuCommissariat(Long commissariatId);

    /** 5.8 : la demande part avec le statut « En attente ». */
    DemandeResume envoyer(Long commissariatId, NouvelleDemandeRequest requete);

    /** 5.9 : accepter, ou refuser avec un motif. */
    DemandeResume repondre(Long commissariatId, Long demandeId, ReponseRequest reponse);

    /** 5.10 : les départements impliqués, après l'acceptation. */
    DemandeResume choisirDepartements(Long commissariatId, Long demandeId, List<Long> departementIds);

    /** F5 : l'émetteur transfère l'affaire au commissariat qui a accepté la demande. */
    DemandeResume transferer(Long commissariatId, Long demandeId, Long departementId);
}
