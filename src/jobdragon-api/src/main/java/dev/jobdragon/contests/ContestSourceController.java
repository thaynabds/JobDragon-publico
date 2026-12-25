package dev.jobdragon.contests;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.jobdragon.common.security.CurrentUser;
import dev.jobdragon.contests.ContestSourceDtos.SourceRequest;
import dev.jobdragon.contests.ContestSourceDtos.SourceUpdate;
import dev.jobdragon.contests.ContestSourceDtos.SourceView;
import jakarta.validation.Valid;

/** Fontes de concursos e hackathons: a pessoa adiciona, troca a frequência, pausa e exclui. */
@RestController
@RequestMapping("/api/v1/contest-sources")
class ContestSourceController {

    private final ContestSourceService service;
    private final CurrentUser currentUser;

    ContestSourceController(ContestSourceService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<SourceView> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    SourceView create(@Valid @RequestBody SourceRequest request) {
        return service.create(currentUser.id(), request);
    }

    @PatchMapping("/{id}")
    SourceView update(@PathVariable UUID id, @Valid @RequestBody SourceUpdate update) {
        return service.update(currentUser.id(), id, update);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }
}
