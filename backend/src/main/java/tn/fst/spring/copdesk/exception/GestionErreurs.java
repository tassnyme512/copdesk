package tn.fst.spring.copdesk.exception;

import lombok.extern.slf4j.Slf4j;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Traduit les exceptions des services en réponses HTTP, au même endroit pour toute l'API (cours, séance 8).
 * Le corps est un JSON standard : { "status": 404, "detail": "Affaire introuvable." }.
 */
@RestControllerAdvice
@Slf4j
public class GestionErreurs extends ResponseEntityExceptionHandler {

    /** Objet introuvable (règle S6 du cours). */
    @ExceptionHandler(EntityNotFoundException.class)
    public ProblemDetail introuvable(EntityNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    /** Règle métier non respectée (règle S6 du cours) : par exemple clôturer une affaire sans rapport d'enquête. */
    @ExceptionHandler(IllegalStateException.class)
    public ProblemDetail regleNonRespectee(IllegalStateException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    /** Donnée invalide : un champ manquant, un grade inconnu… */
    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail donneeInvalide(IllegalArgumentException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    /** Connecté, mais sans le droit : 403. */
    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail interdit(AccessDeniedException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, e.getMessage());
    }

    /** Pas (ou plus) identifié : 401. */
    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail nonIdentifie(AuthenticationException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    /** Toute autre erreur : on la garde en entier dans le journal, et le client reçoit un 500 sans détails. */
    @ExceptionHandler(Exception.class)
    public ProblemDetail inattendue(Exception e) {
        // Les erreurs HTTP de Spring (404, 405, 415…) sont traitées par ResponseEntityExceptionHandler.
        log.error("Erreur inattendue", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur interne du serveur.");
    }
}
