package com.copdesk.cooperation.dto;

import jakarta.validation.constraints.NotNull;

/** Transfert d'une affaire : le département du commissariat partenaire qui la reprend. */
public record TransfertRequest(@NotNull Long departementId) {
}
