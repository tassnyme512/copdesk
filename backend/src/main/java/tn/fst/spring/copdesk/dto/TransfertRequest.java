package tn.fst.spring.copdesk.dto;

import jakarta.validation.constraints.NotNull;

/** Transfert d'une affaire : le département du commissariat partenaire qui la reprend. */
public record TransfertRequest(@NotNull Long departementId) {
}
