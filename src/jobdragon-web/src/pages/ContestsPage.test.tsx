import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Contest } from "../api/types";
import { I18nProvider } from "../i18n/I18nContext";
import { ContestsPage, PROGRAM_KINDS } from "./ContestsPage";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));
vi.mock("react-router", () => ({ useNavigate: () => navigate }));

const api = vi.hoisted(() => ({
  contests: vi.fn(),
  contestAreas: vi.fn(),
  profiles: vi.fn(),
  contestPrefill: vi.fn(),
  createContest: vi.fn(),
  createJob: vi.fn(),
  updateContest: vi.fn(),
  deleteContest: vi.fn(),
  scanContest: vi.fn(),
  addContestWatch: vi.fn(),
  deleteContestWatch: vi.fn(),
  contestSources: vi.fn(),
  createContestSource: vi.fn(),
  updateContestSource: vi.fn(),
  deleteContestSource: vi.fn(),
}));
vi.mock("../api/endpoints", () => ({ api }));

const base = { organ: null, board: null, notice: null, roleName: null, registration: null, searchName: null,
  validUntil: null, notes: null, stages: [], watches: [], documents: [], matches: [], stateCode: null, city: null };
const contests: Contest[] = [
  { ...base, id: "c1", name: "Concurso Saúde", kind: "CONCURSO", areas: ["SAUDE.MED"] },
  { ...base, id: "h1", name: "Hackathon Dados", kind: "HACKATHON", areas: ["TI.DADOS.ANALISTA"] },
];
const tree = [{ code: "TI", name: "Tecnologia", children: [{ code: "TI.DADOS", name: "Dados", children: [
  { code: "TI.DADOS.ANALISTA", name: "Analista de dados", children: [] }] }] },
  { code: "SAUDE", name: "Saúde", children: [{ code: "SAUDE.MED", name: "Médico", children: [] }] }];

const renderPage = (kinds = PROGRAM_KINDS) => render(
  <I18nProvider initial="pt-BR"><ContestsPage kinds={kinds} /></I18nProvider>,
);

describe("página de concursos e programas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contests.mockResolvedValue({ data: contests });
    api.contestAreas.mockResolvedValue({ data: tree });
    api.contestSources.mockResolvedValue({ data: [] });
    api.profiles.mockResolvedValue({ data: [{ id: "p1", name: "Perfil dados" }] });
    api.contestPrefill.mockResolvedValue({ data: [
      { field: "cargo", value: "Analista de dados", source: "PERFIL" },
      { field: "cpf", value: null, source: "PESSOA" },
    ] });
  });

  it("mostra só os programas (hackathons, bootcamps, trainees) na página de hackathons", async () => {
    renderPage(PROGRAM_KINDS);
    expect(await screen.findByText("Hackathon Dados")).toBeTruthy();
    expect(screen.queryByText("Concurso Saúde")).toBeNull();
  });

  it("mostra só os concursos na página de concursos", async () => {
    renderPage(["CONCURSO"]);
    expect(await screen.findByText("Concurso Saúde")).toBeTruthy();
    expect(screen.queryByText("Hackathon Dados")).toBeNull();
  });

  it("filtra por área, incluindo profissões dentro da área escolhida", async () => {
    renderPage(["CONCURSO", ...PROGRAM_KINDS]);
    await screen.findByText("Concurso Saúde");
    await userEvent.selectOptions(screen.getByLabelText("Filtrar por área"), "TI.DADOS");
    expect(screen.getByText("Hackathon Dados")).toBeTruthy();
    expect(screen.queryByText("Concurso Saúde")).toBeNull();
  });

  it("mostra os valores de inscrição: do perfil e os sensíveis como da pessoa", async () => {
    renderPage(PROGRAM_KINDS);
    const card = (await screen.findByText("Hackathon Dados")).closest("section, article, div.card") as HTMLElement;
    await userEvent.click(within(card ?? document.body).getByRole("button", { name: "Valores para a inscrição" }));
    await waitFor(() => expect(api.contestPrefill).toHaveBeenCalledWith("h1", "p1"));
    expect((await screen.findAllByText("Analista de dados")).length).toBeGreaterThan(0);
    expect(screen.getByText(/Dado pessoal ou sensível/)).toBeTruthy();
  });

  it("o formulário de cadastro começa com o tipo da página", async () => {
    renderPage(PROGRAM_KINDS);
    await screen.findByText("Hackathon Dados");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    expect((screen.getByLabelText("Tipo") as HTMLSelectElement).value).toBe("HACKATHON");
  });

  it("acompanhar como vaga cria a vaga com os dados da oportunidade e abre a tela dela", async () => {
    api.createJob.mockResolvedValue({ data: { id: "j1" } });
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Acompanhar como vaga" }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/vagas/j1"));
    expect(api.createJob).toHaveBeenCalledWith(expect.objectContaining({
      source: "HACKATHON", company: "Hackathon Dados", title: "Hackathon Dados", url: null, requirements: [] }));
  });
});
