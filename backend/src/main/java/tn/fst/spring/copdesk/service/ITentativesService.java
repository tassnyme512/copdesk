package tn.fst.spring.copdesk.service;

/**
 * « Compte bloqué après 3 tentatives » : au 3e mauvais mot de passe d'affilée,
 * le compte est désactivé. Seul l'administrateur peut le réactiver (écran Modifier le compte).
 */
public interface ITentativesService {

    /** Un mauvais mot de passe pour ce login. Ne fait rien si le login n'existe pas. */
    void echec(String login);

    /** Une connexion réussie remet le compteur à 0. */
    void succes(String login);
}
