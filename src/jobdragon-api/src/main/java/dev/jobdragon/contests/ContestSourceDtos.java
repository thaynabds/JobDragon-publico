package dev.jobdragon.contests;

import java.time.Instant;
import java.util.UUID;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import dev.jobdragon.contests.ContestDtos.ContestKind;

/** Contratos da fonte de oportunidades. Frequência em horas: de 6 a 168 (de quatro vezes ao dia a uma vez por semana). */
public final class ContestSourceDtos {

    public static final int MIN_FREQUENCY_HOURS = 6;
    public static final int MAX_FREQUENCY_HOURS = 168;

    private ContestSourceDtos() {
    }

    public record SourceRequest(
            @NotBlank @Size(max = 120) @Pattern(regexp = ".*\\S.*") String name,
            ContestKind kind,
            @NotBlank @Size(max = 2048) String url,
            @NotNull @Min(MIN_FREQUENCY_HOURS) @Max(MAX_FREQUENCY_HOURS) Integer frequencyHours,
            Boolean enabled) {
    }

    /** Atualização parcial: campo ausente (nulo) não muda. */
    public record SourceUpdate(
            @Size(max = 120) @Pattern(regexp = ".*\\S.*") String name,
            @Min(MIN_FREQUENCY_HOURS) @Max(MAX_FREQUENCY_HOURS) Integer frequencyHours,
            Boolean enabled) {
    }

    public record SourceView(UUID id, String name, ContestKind kind, String url, int frequencyHours, boolean enabled,
            Instant lastCheckedAt, String lastStatus, boolean manualOnly) {
    }
}
