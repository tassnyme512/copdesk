package com.copdesk.comptes;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** « fr » ou « ar ». */
public record ChangementLangue(@NotNull @Pattern(regexp = "fr|ar") String langue) {
}
