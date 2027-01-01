package tn.fst.spring.copdesk.dto;

/**
 * Réponse de POST /api/auth/connexion : le jeton à renvoyer dans l'en-tête
 * « Authorization: Bearer &lt;jeton&gt; », et la personne connectée.
 */
public record ReponseConnexion(String jeton, String type, UtilisateurConnecte utilisateur) {

    public static ReponseConnexion bearer(String jeton, UtilisateurConnecte utilisateur) {
        return new ReponseConnexion(jeton, "Bearer", utilisateur);
    }
}
