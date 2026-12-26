package dev.jobdragon.contests;

import java.net.URI;
import java.time.Clock;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.jobdragon.common.error.DomainException;
import dev.jobdragon.common.error.NotFoundException;
import dev.jobdragon.common.text.UrlCanonicalizer;
import dev.jobdragon.contests.ContestDtos.ContestKind;
import dev.jobdragon.contests.ContestSourceDtos.SourceRequest;
import dev.jobdragon.contests.ContestSourceDtos.SourceUpdate;
import dev.jobdragon.contests.ContestSourceDtos.SourceView;
import dev.jobdragon.jobs.link.SafeWebFetcher;

/** Fontes de concursos, hackathons, bootcamps e programas cadastradas pela pessoa. Só ela vê e mexe nas suas. */
@Service
public class ContestSourceService {

    static final int MAX_SOURCES = 30;

    private final ContestSourceRepository sources;
    private final Clock clock;

    ContestSourceService(ContestSourceRepository sources, Clock clock) {
        this.sources = sources;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<SourceView> list(UUID userId) {
        return sources.findByUserIdOrderByCreatedAtAsc(userId).stream().map(ContestSourceService::view).toList();
    }

    @Transactional
    public SourceView create(UUID userId, SourceRequest request) {
        String url = webUrl(request.url());
        var existing = sources.findByUserIdAndUrl(userId, url);
        if (existing.isPresent()) {
            return moveToOtherScreen(existing.get(), request);
        }
        if (sources.countByUserId(userId) >= MAX_SOURCES) {
            throw DomainException.badRequest("source_limit", "Limite de fontes atingido");
        }
        ContestSource source = new ContestSource();
        source.id = UUID.randomUUID();
        source.userId = userId;
        source.name = request.name().strip();
        source.kind = request.kind() == null ? ContestKind.CONCURSO : request.kind();
        source.url = url;
        source.frequencyHours = request.frequencyHours();
        source.enabled = request.enabled() == null || request.enabled();
        source.createdAt = clock.instant();
        source.updatedAt = source.createdAt;
        return view(sources.save(source));
    }

    /**
     * Concursos e Hackathons são telas separadas: uma fonte salva numa fica escondida na outra. Cadastrar o mesmo
     * endereço escolhendo um tipo da outra tela traz a fonte para ela (issue #477); no mesmo grupo, é repetida.
     */
    private SourceView moveToOtherScreen(ContestSource source, SourceRequest request) {
        if (request.kind() == null || (request.kind() == ContestKind.CONCURSO) == (source.kind == ContestKind.CONCURSO)) {
            throw DomainException.conflict("source_exists", "Esta fonte já está cadastrada");
        }
        source.name = request.name().strip();
        source.kind = request.kind();
        source.frequencyHours = request.frequencyHours();
        source.enabled = request.enabled() == null || request.enabled();
        source.updatedAt = clock.instant();
        return view(source);
    }

    /** Campos enviados mudam; os que faltam ficam como estão. A frequência é a que a pessoa escolheu. */
    @Transactional
    public SourceView update(UUID userId, UUID id, SourceUpdate update) {
        ContestSource source = load(userId, id);
        if (update.name() != null) {
            source.name = update.name().strip();
        }
        if (update.frequencyHours() != null) {
            source.frequencyHours = update.frequencyHours();
        }
        if (update.enabled() != null) {
            source.enabled = update.enabled();
        }
        source.updatedAt = clock.instant();
        return view(source);
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        sources.delete(load(userId, id));
    }

    private ContestSource load(UUID userId, UUID id) {
        return sources.findByIdAndUserId(id, userId).orElseThrow(() -> new NotFoundException("Fonte"));
    }

    /** Só http e https, e só destinos públicos (mesma proteção do acompanhamento de páginas). */
    static String webUrl(String raw) {
        String url;
        try {
            url = UrlCanonicalizer.optional(raw.strip());
        } catch (IllegalArgumentException ex) {
            throw DomainException.badRequest("invalid_url", "Endereço inválido");
        }
        URI uri;
        try {
            uri = URI.create(url);
        } catch (IllegalArgumentException ex) {
            throw DomainException.badRequest("invalid_url", "Endereço inválido");
        }
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        if (!scheme.equals("https") && !scheme.equals("http")) {
            throw DomainException.badRequest("invalid_url", "Use um endereço http ou https");
        }
        SafeWebFetcher.checkDestination(uri);
        return url;
    }

    private static SourceView view(ContestSource s) {
        return new SourceView(s.id, s.name, s.kind, s.url, s.frequencyHours, s.enabled, s.lastCheckedAt, s.lastStatus,
                ManualOnlySites.matches(s.url) || "BLOCKED".equals(s.lastStatus));
    }
}
