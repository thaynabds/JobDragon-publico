package dev.jobdragon.common.web;

import java.io.IOException;
import java.time.Clock;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Conta os erros inesperados (500) da última hora, em memória, para o alerta externo (issue #287). Só o status 500
 * entra: 502 e 503 são respostas previstas (provedora fora, servidor ocupado, função não configurada). Não guarda
 * nada da requisição, e a contagem zera quando a API reinicia.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class ServerErrorAlertFilter extends OncePerRequestFilter {

    static final int LIMIT = 10;
    private static final int MINUTES = 60;

    private final Clock clock;
    private final long[] minute = new long[MINUTES];
    private final int[] count = new int[MINUTES];

    public ServerErrorAlertFilter(Clock clock) {
        this.clock = clock;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        boolean finished = false;
        try {
            chain.doFilter(request, response);
            finished = true;
        } finally {
            // Exceção que escapa de um filtro vira 500 no servidor web, depois daqui.
            if (!finished || response.getStatus() == HttpServletResponse.SC_INTERNAL_SERVER_ERROR) {
                record();
            }
        }
    }

    private synchronized void record() {
        long now = clock.instant().getEpochSecond() / 60;
        int slot = (int) Math.floorMod(now, MINUTES);
        if (minute[slot] != now) {
            minute[slot] = now;
            count[slot] = 0;
        }
        count[slot]++;
    }

    /** Verdadeiro quando houve pelo menos {@value #LIMIT} erros 500 na última hora. */
    public synchronized boolean tooManyErrors() {
        long oldest = clock.instant().getEpochSecond() / 60 - MINUTES;
        int total = 0;
        for (int i = 0; i < MINUTES; i++) {
            if (minute[i] > oldest) {
                total += count[i];
            }
        }
        return total >= LIMIT;
    }
}
