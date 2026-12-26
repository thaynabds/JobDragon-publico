package dev.jobdragon.common.web;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Sinal público para o workflow "No ar": 503 quando a API está dando muitos erros. Sem login e sem números, rotas ou
 * mensagens. Usa 503, e não 500, para a própria resposta não entrar na contagem.
 */
@RestController
public class ServerErrorAlertController {

    private final ServerErrorAlertFilter errors;

    public ServerErrorAlertController(ServerErrorAlertFilter errors) {
        this.errors = errors;
    }

    @GetMapping("/api/v1/publico/erros")
    ResponseEntity<Map<String, String>> errorState() {
        boolean many = errors.tooManyErrors();
        return ResponseEntity.status(many ? HttpStatus.SERVICE_UNAVAILABLE : HttpStatus.OK)
                .body(Map.of("status", many ? "MUITOS_ERROS" : "OK"));
    }
}
