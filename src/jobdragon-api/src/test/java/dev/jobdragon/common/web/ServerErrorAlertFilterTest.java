package dev.jobdragon.common.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletResponse;

class ServerErrorAlertFilterTest {

    private Instant now = Instant.parse("2026-01-10T12:00:00Z");
    private final ServerErrorAlertFilter filter = new ServerErrorAlertFilter(new Clock() {
        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    });

    private void answer(int status, int times) throws Exception {
        for (int i = 0; i < times; i++) {
            filter.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(),
                    (request, response) -> ((HttpServletResponse) response).setStatus(status));
        }
    }

    @Test
    void alertsOnlyFromTheTenthServerErrorAndForgetsAfterOneHour() throws Exception {
        answer(500, ServerErrorAlertFilter.LIMIT - 1);
        assertThat(filter.tooManyErrors()).isFalse();

        now = now.plus(Duration.ofMinutes(30));
        answer(500, 1);
        assertThat(filter.tooManyErrors()).isTrue();

        now = now.plus(Duration.ofMinutes(31));
        assertThat(filter.tooManyErrors()).isFalse();
    }

    @Test
    void expectedAnswersDoNotCount() throws Exception {
        for (int status : new int[] {200, 401, 404, 429, 502, 503}) {
            answer(status, ServerErrorAlertFilter.LIMIT);
        }
        assertThat(filter.tooManyErrors()).isFalse();
    }

    @Test
    void exceptionThatEscapesCountsAsServerError() {
        for (int i = 0; i < ServerErrorAlertFilter.LIMIT; i++) {
            assertThatThrownBy(() -> filter.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(),
                    (request, response) -> {
                        throw new ServletException("falhou");
                    })).isInstanceOf(ServletException.class);
        }
        assertThat(filter.tooManyErrors()).isTrue();
    }
}
