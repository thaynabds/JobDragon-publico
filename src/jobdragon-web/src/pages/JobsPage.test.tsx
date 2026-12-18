import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { I18nProvider } from "../i18n/I18nContext";
import { JobsPage } from "./JobsPage";

const api = vi.hoisted(() => ({
  jobs: vi.fn(),
  setFavorite: vi.fn(),
  similarJobs: vi.fn(),
  createJob: vi.fn(),
  hideJobs: vi.fn(),
}));
vi.mock("../api/endpoints", () => ({ api }));

const summary = (id: string, title: string, favorite = false) => ({
  id,
  title,
  company: "Empresa",
  location: null,
  workMode: null,
  status: "OPEN",
  source: "MANUAL",
  url: null,
  foundAt: "2026-11-07T10:00:00Z",
  watchedSourceId: null,
  favorite,
});

const page = (content: unknown[]) => ({
  data: {
    content,
    page: 0,
    size: 20,
    totalElements: content.length,
    totalPages: 1,
  },
});

const renderPage = () =>
  render(
    <I18nProvider initial="pt-BR">
      <MemoryRouter>
        <JobsPage />
      </MemoryRouter>
    </I18nProvider>,
  );

beforeEach(() => {
  Object.values(api).forEach((mock) => mock.mockReset());
  window.localStorage.clear();
});

describe("favoritas e vagas parecidas (#110)", () => {
  it("favorita uma vaga e mostra as parecidas com explicação", async () => {
    api.jobs.mockResolvedValue(page([summary("j1", "Desenvolvedora Java")]));
    api.similarJobs.mockResolvedValue({ data: [] });
    api.setFavorite.mockResolvedValue({
      data: summary("j1", "Desenvolvedora Java", true),
    });
    const user = userEvent.setup({ delay: null });
    renderPage();

    const star = await screen.findByRole("button", {
      name: "Favoritar Desenvolvedora Java",
    });
    expect(star.getAttribute("aria-pressed")).toBe("false");
    expect(await screen.findByText(/Favorite vagas na lista/)).toBeTruthy();

    api.similarJobs.mockResolvedValue({
      data: [
        {
          job: summary("j2", "Desenvolvedor Java Pleno"),
          score: 58,
          basisJobId: "j1",
          basisTitle: "Desenvolvedora Java",
          sharedWords: ["desenvolvedor", "java"],
          sharedSkills: ["java"],
        },
      ],
    });
    await user.click(star);
    await waitFor(() => expect(api.setFavorite).toHaveBeenCalledWith("j1", true));
    expect(await screen.findByText("58% parecida")).toBeTruthy();
    expect(screen.getByText(/palavras em comum: desenvolvedor, java/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Desenvolvedor Java Pleno" }).getAttribute("href")).toBe("/vagas/j2");
  });

  it("troca a base, ajusta o mínimo e filtra só as favoritas", async () => {
    api.jobs.mockResolvedValue(page([summary("j1", "Dev", true)]));
    api.similarJobs.mockResolvedValue({ data: [] });
    const user = userEvent.setup({ delay: null });
    renderPage();
    await screen.findByRole("button", { name: "Tirar Dev dos favoritos" });

    await user.selectOptions(screen.getByRole("combobox", { name: "Parecidas com" }), "APPLIED");
    await waitFor(() =>
      expect(api.similarJobs).toHaveBeenLastCalledWith({
        basis: "APPLIED",
        minScore: 30,
        limit: 10,
      }),
    );
    expect(await screen.findByText(/últimas candidaturas enviadas/)).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: "Mostrar só as favoritas" }));
    await waitFor(() =>
      expect(api.jobs).toHaveBeenLastCalledWith({
        page: 0,
        size: 20,
        favorite: true,
      }),
    );
  });
});

describe("tirar vagas da lista (X e seleção em lote)", () => {
  it("o X tira uma vaga, a seleção tira várias de uma vez, e nada é apagado", async () => {
    api.jobs.mockResolvedValue(page([summary("j1", "Dev Um"), summary("j2", "Dev Dois"), summary("j3", "Dev Três")]));
    api.similarJobs.mockResolvedValue({ data: [] });
    api.hideJobs.mockResolvedValue({ data: { count: 1 } });
    const user = userEvent.setup({ delay: null });
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Tirar Dev Um da lista" }));
    await waitFor(() => expect(api.hideJobs).toHaveBeenLastCalledWith(["j1"]));

    api.hideJobs.mockResolvedValue({ data: { count: 2 } });
    await user.click(screen.getByRole("checkbox", { name: "Selecionar Dev Dois" }));
    await user.click(screen.getByRole("checkbox", { name: "Selecionar Dev Três" }));
    await user.click(screen.getByRole("button", { name: "Tirar da lista as selecionadas (2)" }));
    await waitFor(() => expect(api.hideJobs).toHaveBeenLastCalledWith(["j2", "j3"]));
    expect(await screen.findByText(/2 vaga\(s\) tirada\(s\) da lista/)).toBeTruthy();
  });
});

describe("semelhança mínima guardada", () => {
  it("o percentual escolhido continua marcado depois de sair e voltar à página", async () => {
    api.jobs.mockResolvedValue(page([summary("j1", "Dev")]));
    api.similarJobs.mockResolvedValue({ data: [] });
    const primeira = renderPage();
    const slider = await screen.findByRole("slider", { name: /Semelhança mínima/ });
    fireEvent.change(slider, { target: { value: "45" } });
    expect(await screen.findByText("Semelhança mínima: 45")).toBeTruthy();
    expect(window.localStorage.getItem("jobdragon.semelhancaMinima")).toBe("45");
    primeira.unmount();

    renderPage();
    expect(await screen.findByText("Semelhança mínima: 45")).toBeTruthy();
    await waitFor(() => expect(api.similarJobs).toHaveBeenLastCalledWith({ basis: "FAVORITES", minScore: 45, limit: 10 }));
  });

  it("valor guardado inválido volta ao padrão de 30", async () => {
    window.localStorage.setItem("jobdragon.semelhancaMinima", "lixo");
    api.jobs.mockResolvedValue(page([summary("j1", "Dev")]));
    api.similarJobs.mockResolvedValue({ data: [] });
    renderPage();
    expect(await screen.findByText("Semelhança mínima: 30")).toBeTruthy();
  });
});
