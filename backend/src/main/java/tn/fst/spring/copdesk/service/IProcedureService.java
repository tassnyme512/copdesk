package tn.fst.spring.copdesk.service;

import tn.fst.spring.copdesk.dto.NouvelleProcedure;
import tn.fst.spring.copdesk.dto.ProcedureResume;
import java.util.List;

/** Les procédures d'une affaire : plainte, arrestation, enquête. Implémenté par ProcedureServiceImpl. */
public interface IProcedureService {

    /** Ajoute une procédure à une affaire confiée à l'officier connecté. */
    ProcedureResume enregistrer(Long affaireId, NouvelleProcedure demande, String login);

    /** Toutes les procédures d'une affaire, de la plus ancienne à la plus récente. */
    List<ProcedureResume> historique(Long affaireId, String login);
}
