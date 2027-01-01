package tn.fst.spring.copdesk.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** « fr » ou « ar ». */
public record ChangementLangue(@NotNull @Pattern(regexp = "fr|ar") String langue) {
}
