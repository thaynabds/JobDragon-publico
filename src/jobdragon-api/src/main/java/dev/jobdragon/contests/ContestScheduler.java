package dev.jobdragon.contests;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Rodada de concursos em intervalo longo, para não sobrecarregar sites oficiais nem o servidor gratuito. */
@Component
@ConditionalOnProperty(prefix = "jobdragon.sources.scheduler", name = "enabled", havingValue = "true", matchIfMissing = true)
class ContestScheduler {

    private static final Logger log = LoggerFactory.getLogger(ContestScheduler.class);

    private final ContestScanner scanner;

    private final ContestSourceScanner sourceScanner;

    ContestScheduler(ContestScanner scanner, ContestSourceScanner sourceScanner) {
        this.scanner = scanner;
        this.sourceScanner = sourceScanner;
    }

    @Scheduled(initialDelayString = "${jobdragon.contests.initial-delay:PT10M}", fixedDelayString = "${jobdragon.contests.interval:PT6H}")
    void tick() {
        try {
            scanner.scanAll();
        } catch (RuntimeException ex) {
            log.error("Ciclo de concursos falhou", ex);
        }
    }

    /** A frequência é por fonte (de 6 a 168 horas); a rodada só lê as que venceram. */
    @Scheduled(initialDelayString = "${jobdragon.contests.sources.initial-delay:PT5M}",
            fixedDelayString = "${jobdragon.contests.sources.interval:PT1H}")
    void sourcesTick() {
        try {
            sourceScanner.scanDue();
        } catch (RuntimeException ex) {
            log.error("Ciclo das fontes de concursos falhou", ex);
        }
    }
}
