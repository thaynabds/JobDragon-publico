package dev.jobdragon.common.error;

import java.net.URI;

import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

/**
 * Garante o campo {@code instance} (RFC 9457) em todo Problem Details dos controllers. Com Spring Boot 4.2 o framework não
 * preenche mais esse campo sozinho. Usa só o caminho da requisição, sem query string, para não expor parâmetros.
 */
@ControllerAdvice
public final class ProblemInstanceAdvice implements ResponseBodyAdvice<Object> {

    private static final int MAX_LENGTH = 512;

    @Override
    public boolean supports(MethodParameter returnType, Class<? extends HttpMessageConverter<?>> converterType) {
        return true;
    }

    @Override
    public Object beforeBodyWrite(Object body, MethodParameter returnType, MediaType selectedContentType,
            Class<? extends HttpMessageConverter<?>> selectedConverterType, ServerHttpRequest request, ServerHttpResponse response) {
        if (body instanceof ProblemDetail problem && problem.getInstance() == null
                && request instanceof ServletServerHttpRequest servlet) {
            String path = servlet.getServletRequest().getRequestURI();
            if (path != null && !path.isEmpty()) {
                String limited = path.length() > MAX_LENGTH ? path.substring(0, MAX_LENGTH) : path;
                try {
                    problem.setInstance(URI.create(limited));
                } catch (IllegalArgumentException ignorado) {
                    // caminho que não é um URI válido fica sem instance, sem vazar o valor cru
                }
            }
        }
        return body;
    }
}
