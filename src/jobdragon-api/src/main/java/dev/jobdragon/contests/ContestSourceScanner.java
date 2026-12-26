package dev.jobdragon.contests;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.List;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import dev.jobdragon.common.error.DomainException;
import dev.jobdragon.jobs.link.SafeWebFetcher;
import dev.jobdragon.notifications.NotificationDraft;
import dev.jobdragon.notifications.NotificationPriority;
import dev.jobdragon.notifications.NotificationService;
import dev.jobdragon.notifications.NotificationType;
import dev.jobdragon.profiles.ProfileService;

/**
 * Lê as fontes cadastradas pela pessoa, na frequência que ela escolheu, e avisa sobre o que parece inscrição aberta na
 * área dos perfis dela. O aviso nunca afirma que a inscrição está aberta: ela confere no site.
 */
@Service
public class ContestSourceScanner {

    static final int MAX_BYTES = 2 * 1024 * 1024;
    static final int MAX_NOTICES_PER_RUN = 10;

    private static final Logger log = LoggerFactory.getLogger(ContestSourceScanner.class);

    private final ContestSourceRepository sources;
    private final SafeWebFetcher fetcher;
    private final ProfileService profiles;
    private final NotificationService notifications;
    private final Clock clock;

    ContestSourceScanner(ContestSourceRepository sources, SafeWebFetcher fetcher, ProfileService profiles,
            NotificationService notifications, Clock clock) {
        this.sources = sources;
        this.fetcher = fetcher;
        this.profiles = profiles;
        this.notifications = notifications;
        this.clock = clock;
    }

    /** Lê só as fontes ativas cuja frequência já venceu; a falha de uma não interrompe as outras. */
    void scanDue() {
        Instant now = clock.instant();
        for (ContestSource source : sources.findByEnabledTrue()) {
            if (source.lastCheckedAt != null && source.lastCheckedAt.plus(source.frequencyHours, ChronoUnit.HOURS).isAfter(now)) {
                continue;
            }
            try {
                sources.markChecked(source.id, now, scan(source));
            } catch (RuntimeException ex) {
                log.warn("Busca na fonte {} falhou: {}", source.id, ex.getClass().getSimpleName());
                sources.markChecked(source.id, now, "FAILED");
            }
        }
    }

    private String scan(ContestSource source) {
        if (ManualOnlySites.matches(source.url)) {
            return "MANUAL";
        }
        URI uri = URI.create(source.url);
        if (!RobotsRules.allowedBy(fetcher, uri)) {
            return "BLOCKED";
        }
        String html;
        try {
            html = new String(fetcher.fetchBytes(uri, MAX_BYTES), StandardCharsets.UTF_8);
        } catch (DomainException ex) {
            return "FAILED";
        }
        Set<String> areas = OpportunityLinks.topAreas(profiles.areas(source.userId));
        List<OpportunityLinks.Link> found = OpportunityLinks.find(uri, html, source.kind, areas,
                clock.instant().atZone(ZoneOffset.UTC).getYear());
        int sent = 0;
        for (OpportunityLinks.Link link : found) {
            if (sent >= MAX_NOTICES_PER_RUN) {
                break;
            }
            Instant now = clock.instant();
            boolean recorded = notifications.record(source.userId, new NotificationDraft(NotificationType.SOURCE_TO_CHECK.name(),
                    NotificationType.SOURCE_TO_CHECK, NotificationPriority.MEDIUM,
                    "contest-source:" + sha256(link.url()), null, null, null, source.name, link.title(),
                    link.url(), "Possível inscrição aberta. Confira os prazos no site.", now, null, null), link.url()).isPresent();
            sent += recorded ? 1 : 0;
        }
        return "OK";
    }

    private static String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
