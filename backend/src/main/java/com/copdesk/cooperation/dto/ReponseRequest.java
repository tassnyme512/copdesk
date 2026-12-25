package com.copdesk.cooperation.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Tâche 5.9 : accepter, ou refuser avec un motif. */
public record ReponseRequest(@NotNull Boolean accepter, @Size(max = 1000) String motifRefus) {
}
