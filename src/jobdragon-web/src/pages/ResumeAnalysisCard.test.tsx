import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LOCALES } from "../i18n/messages";
import { I18nProvider } from "../i18n/I18nContext";
import { AREAS, ResumeAnalysisCard, STRENGTHS, WEAKNESSES } from "./ResumeAnalysisCard";

const api = vi.hoisted(() => ({ resumeAnalysis: vi.fn() }));
vi.mock("../api/endpoints", () => ({ api }));

const renderCard = () =>
  render(
    <I18nProvider initial="pt-BR">
      <MemoryRouter>
        <ResumeAnalysisCard profileId="p1" />
      </MemoryRouter>
    </I18nProvider>,
  );

beforeEach(() => api.resumeAnalysis.mockReset());

describe("análise do currículo (#256)", () => {
  it("mostra fortes, fracos com o que fazer, áreas com cargos e vagas que combinam", async () => {
    api.resumeAnalysis.mockResolvedValue({
      data: {
        score: 60,
        strengths: [{ code: "TOP_SKILLS", params: { skills: "Java, Spring Boot" } }],
        weaknesses: [
          { code: "NO_SUMMARY", params: {} },
          { code: "CODIGO_NOVO", params: {} },
        ],
        areas: [{ area: "BACKEND", percent: 83, matched: ["Java", "Spring Boot"], missing: ["docker"], experience: true }],
        jobs: [{ jobId: "j1", title: "Desenvolvedora Java", company: "ACME", score: 90, recommendation: "APPLY" }],
        jobsSeen: 12,
      },
    });
    renderCard();

    expect(await screen.findByText("Currículo 60% completo")).toBeTruthy();
    expect(api.resumeAnalysis).toHaveBeenCalledWith("p1");
    expect(screen.getByText("Competências fortes: Java, Spring Boot.")).toBeTruthy();
    expect(screen.getByText(/Falta o resumo profissional/)).toBeTruthy();
    expect(screen.queryByText(/CODIGO_NOVO/)).toBeNull();
    expect(screen.getByText("Desenvolvimento back-end")).toBeTruthy();
    expect(screen.getByText("você já atuou na área")).toBeTruthy();
    expect(screen.getByText("Para crescer na área: docker")).toBeTruthy();
    expect(screen.getByText(/Procure por: Desenvolvedor\(a\) back-end/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Desenvolvedora Java" }).getAttribute("href")).toBe("/vagas/j1");
    expect(screen.queryByText(/Com pelo menos 5/)).toBeNull();
  });

  it("com poucas vagas coletadas, explica e aponta para buscar vagas", async () => {
    api.resumeAnalysis.mockResolvedValue({ data: { score: 0, strengths: [], weaknesses: [], areas: [], jobs: [], jobsSeen: 2 } });
    renderCard();

    expect(await screen.findByText(/Você tem 2 vaga\(s\) coletada\(s\)/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Buscar vagas" }).getAttribute("href")).toBe("/fontes");
    expect(screen.getByText(/Ainda não há competências suficientes/)).toBeTruthy();
  });

  it("todo código que a API devolve tem texto em todos os idiomas", () => {
    for (const messages of Object.values(LOCALES)) {
      for (const code of STRENGTHS) expect(messages).toHaveProperty(`analysis.strength.${code}`);
      for (const code of WEAKNESSES) expect(messages).toHaveProperty(`analysis.weakness.${code}`);
      for (const area of AREAS) {
        expect(messages).toHaveProperty(`analysis.area.${area}`);
        expect(messages).toHaveProperty(`analysis.titles.${area}`);
      }
    }
  });
});
