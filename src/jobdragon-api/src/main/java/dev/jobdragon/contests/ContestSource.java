package dev.jobdragon.contests;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import dev.jobdragon.contests.ContestDtos.ContestKind;

/** Fonte cadastrada pela pessoa para acompanhar oportunidades. A frequência é dela; a busca usa esse valor depois. */
@Entity
@Table(name = "contest_source")
class ContestSource {

    @Id
    UUID id;

    @Column(name = "user_id", nullable = false)
    UUID userId;

    @Column(nullable = false)
    String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    ContestKind kind;

    @Column(nullable = false, length = 2048)
    String url;

    @Column(name = "frequency_hours", nullable = false)
    int frequencyHours;

    @Column(nullable = false)
    boolean enabled;

    @Column(name = "last_checked_at")
    Instant lastCheckedAt;

    @Column(name = "last_status")
    String lastStatus;

    @Column(name = "created_at", nullable = false)
    Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;
}
