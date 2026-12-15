import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { I18nProvider } from "../i18n/I18nContext";
import { enderecoDeCandidatura } from "./candidatar";
import { CandidaturaAutomaticaPage } from "./CandidaturaAutomaticaPage";
import { ReviewQueuePage } from "./ReviewQueuePage";

const mocks = vi.hoisted(() => ({
  applications: vi.fn(),
  batchTransition: vi.fn(),
  candidatar: vi.fn(),
  envioAutomatico: vi.fn(),
  definirEnvioAutomatico: vi.fn(),
}));
vi.mock("../api/endpoints", () => ({ api: mocks }));

const app = (id: string, title: string) => ({ id, jobId: "job-" + id, title, company: "ACME", matchScore: 70, createdAt: "2026-11-29T10:00:00Z", notes: null, url: "https://acme.test/" + id });
const ui = (node: React.ReactNode) =>
  render(
    <I18nProvider initial="pt-BR">
      <MemoryRouter>{node}</MemoryRouter>
    </I18nProvider>,
  );

beforeEach(() => {
  window.localStorage.clear();
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.envioAutomatico.mockResolvedValue({ data: { ativo: false, liberado: false, confirmados: 0, limite: 10 } });
});

describe("endereço de candidatura", () => {
  it("só aceita http(s) e troca o # pela marca da extensão", () => {
    expect(enderecoDeCandidatura("https://boards.greenhouse.io/acme/jobs/1#top")).toBe("https://boards.greenhouse.io/acme/jobs/1#jobdragon-candidatar");
    expect(enderecoDeCandidatura("javascript:alert(1)")).toBeNull();
    expect(enderecoDeCandidatura("não é url")).toBeNull();
  });
});

describe("fila de revisão", () => {
  it("aprovar todas manda a fila inteira, de 100 em 100, até esvaziar", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const cheia = { content: [app("1", "Dev Java"), app("2", "Dev Kotlin")], totalElements: 2 };
    mocks.applications.mockResolvedValueOnce({ data: cheia }).mockResolvedValueOnce({ data: cheia }).mockResolvedValue({ data: { content: [], totalElements: 0 } });
    mocks.batchTransition.mockResolvedValue({ data: { updated: 2, failed: [] } });
    ui(<ReviewQueuePage />);
    await userEvent.click(await screen.findByRole("button", { name: "Aprovar todas (2)" }));
    await waitFor(() => expect(mocks.batchTransition).toHaveBeenCalledWith(expect.objectContaining({ ids: ["1", "2"], toState: "PREPARED" })));
    expect(mocks.batchTransition).toHaveBeenCalledTimes(1);
  });
});

describe("candidatura automática", () => {
  it("Próxima abre a vaga com a marca da extensão", async () => {
    mocks.applications.mockResolvedValue({ data: { content: [app("1", "Dev Java")], totalElements: 1 } });
    mocks.candidatar.mockResolvedValue({ data: { applicationId: "1", url: "https://acme.test/1", jaEnviada: false } });
    const aba = { opener: {}, location: { href: "" }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(aba as unknown as Window);
    ui(<CandidaturaAutomaticaPage />);
    await userEvent.click(await screen.findByRole("button", { name: "Próxima vaga (1)" }));
    await waitFor(() => expect(aba.location.href).toBe("https://acme.test/1#jobdragon-candidatar"));
    expect(mocks.candidatar).toHaveBeenCalledWith("job-1");
    expect(aba.opener).toBeNull();
  });

  it("marca a vaga aberta e a marcação continua depois de recarregar a tela", async () => {
    mocks.applications.mockResolvedValue({ data: { content: [app("1", "Dev Java"), app("2", "Dev Kotlin")], totalElements: 2 } });
    mocks.candidatar.mockResolvedValue({ data: { applicationId: "1", url: "https://acme.test/1", jaEnviada: false } });
    vi.spyOn(window, "open").mockReturnValue({ opener: {}, location: { href: "" } } as unknown as Window);
    const primeira = ui(<CandidaturaAutomaticaPage />);
    await userEvent.click(await screen.findByRole("button", { name: "Próxima vaga (2)" }));
    await waitFor(() => expect(screen.getByText("Aberta")).toBeTruthy());
    primeira.unmount();
    ui(<CandidaturaAutomaticaPage />);
    expect(await screen.findByRole("button", { name: "Próxima vaga (1)" })).toBeTruthy();
    expect(screen.getByText("Aberta")).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem("jobdragon.candidaturaAutomatica.abertas") ?? "[]")).toEqual(["1"]);
  });

  it("seleciona em lote e tira da fila, com a marcação das já abertas", async () => {
    mocks.applications
      .mockResolvedValueOnce({ data: { content: [app("1", "Dev Java"), app("2", "Dev Kotlin")], totalElements: 2 } })
      .mockResolvedValue({ data: { content: [], totalElements: 0 } });
    mocks.batchTransition.mockResolvedValue({ data: { updated: 2, failed: [] } });
    window.localStorage.setItem("jobdragon.candidaturaAutomatica.abertas", JSON.stringify(["1"]));
    ui(<CandidaturaAutomaticaPage />);
    await userEvent.click(await screen.findByRole("button", { name: "Marcar as já abertas (1)" }));
    expect((screen.getByRole("checkbox", { name: "Selecionar Dev Java" }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("checkbox", { name: "Selecionar Dev Kotlin" }) as HTMLInputElement).checked).toBe(false);
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Dev Kotlin" }));
    await userEvent.click(screen.getByRole("button", { name: "Tirar da fila selecionadas (2)" }));
    await waitFor(() =>
      expect(mocks.batchTransition).toHaveBeenCalledWith({
        ids: ["1", "2"],
        toState: "CLOSED",
        evidence: "Tirada da fila de candidatura automática pela pessoa",
      }),
    );
    expect(window.localStorage.getItem("jobdragon.candidaturaAutomatica.abertas")).toBe("[]");
  });

  it("o X tira a candidatura da fila como encerrada, com o motivo no histórico", async () => {
    mocks.applications.mockResolvedValueOnce({ data: { content: [app("1", "Dev Java")], totalElements: 1 } }).mockResolvedValue({ data: { content: [], totalElements: 0 } });
    mocks.batchTransition.mockResolvedValue({ data: { updated: 1, failed: [] } });
    ui(<CandidaturaAutomaticaPage />);
    await userEvent.click(await screen.findByRole("button", { name: "Tirar da fila" }));
    await waitFor(() =>
      expect(mocks.batchTransition).toHaveBeenCalledWith({
        ids: ["1"],
        toState: "CLOSED",
        evidence: "Tirada da fila de candidatura automática pela pessoa",
      }),
    );
    expect(mocks.candidatar).not.toHaveBeenCalled();
    expect(mocks.applications).toHaveBeenCalledTimes(2);
  });
});
