import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContestSource } from "../api/types";
import { I18nProvider } from "../i18n/I18nContext";
import { ContestSourcesPanel } from "./ContestSourcesPanel";

const api = vi.hoisted(() => ({
  contestSources: vi.fn(),
  createContestSource: vi.fn(),
  updateContestSource: vi.fn(),
  deleteContestSource: vi.fn(),
}));
vi.mock("../api/endpoints", () => ({ api }));

const hackathon: ContestSource = {
  id: "s1", name: "Devpost", kind: "HACKATHON", url: "https://devpost.com/hackathons",
  frequencyHours: 24, enabled: true, lastCheckedAt: null, lastStatus: null,
};
const programas = ["HACKATHON", "BOOTCAMP", "TRAINEE", "PROGRAMA"] as const;

function painel(kinds: readonly string[] = programas) {
  return render(
    <I18nProvider>
      <ContestSourcesPanel kinds={kinds as never} />
    </I18nProvider>,
  );
}

describe("painel de fontes de concursos e hackathons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contestSources.mockResolvedValue({ data: [hackathon] });
    api.updateContestSource.mockResolvedValue({ ...hackathon, enabled: false });
    api.deleteContestSource.mockResolvedValue(undefined);
  });

  it("pausar envia só o campo ativa", async () => {
    painel();
    await screen.findByText("Devpost");
    await userEvent.click(screen.getByRole("checkbox"));
    await waitFor(() => expect(api.updateContestSource).toHaveBeenCalledWith("s1", { enabled: false }));
  });

  it("trocar a frequência envia só a frequência em horas", async () => {
    painel();
    await screen.findByText("Devpost");
    await userEvent.selectOptions(screen.getByLabelText(/Frequ.*Devpost/), "48");
    await waitFor(() => expect(api.updateContestSource).toHaveBeenCalledWith("s1", { frequencyHours: 48 }));
  });

  it("não mostra nesta página fontes de outro tipo", async () => {
    painel(["CONCURSO"]);
    await screen.findByText(/nenhuma fonte|no sources/i);
    expect(screen.queryByText("Devpost")).toBeNull();
  });

  it("adiciona com nome, endereço, tipo e frequência escolhidos", async () => {
    api.createContestSource.mockResolvedValue(hackathon);
    painel();
    await screen.findByText("Devpost");
    await userEvent.type(screen.getByLabelText(/Nome|Name/), "Bootcamp X");
    await userEvent.type(screen.getByRole("textbox", { name: /Endereço|Page address/ }), "https://example.org/x");
    await userEvent.click(screen.getByRole("button", { name: /Adicionar fonte|Add source/ }));
    await waitFor(() => expect(api.createContestSource).toHaveBeenCalledWith({
      name: "Bootcamp X", kind: "HACKATHON", url: "https://example.org/x", frequencyHours: 24,
    }));
  });

  it("site que proíbe leitura automática mostra o botão para abrir no navegador", async () => {
    api.contestSources.mockResolvedValue({ data: [{ ...hackathon, url: "https://linkedin.com/showcase/x", manualOnly: true }] });
    painel();
    const link = await screen.findByRole("link", { name: /abrir e olhar|open and check/i });
    expect(link.getAttribute("href")).toBe("https://linkedin.com/showcase/x");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});
