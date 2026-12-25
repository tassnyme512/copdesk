package com.copdesk.cooperation.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

/** Tâche 5.10 : les départements impliqués. */
public record DepartementsRequest(@NotEmpty List<Long> departementIds) {
}
