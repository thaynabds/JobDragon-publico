// RF28: central de acessibilidade com temas e filtros de cor do Congo Grey Parrot, sem carregar script externo.
// Os testes leem o código real (index.html, App.tsx e o widget instalado), para o teste falhar se alguém trocar isso.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const RAIZ = process.cwd(); // npm test roda a partir de src/jobdragon-web
const WIDGET = join(RAIZ, "node_modules/@thaynabds/accessability-widget/src/accessability-widget.js");

const ler = (caminho: string): string => readFileSync(join(RAIZ, caminho), "utf8");

describe("RF28: central de acessibilidade", () => {
  it("o app importa o widget do pacote instalado, não de um CDN", () => {
    const app = ler("src/App.tsx");
    expect(app).toMatch(/from "@thaynabds\/accessability-widget\/react"/);
    expect(app).not.toMatch(/accessability-widget@[\w.]+\/src|cdn\.jsdelivr\.net\/gh\/thaynabds/);
  });

  it("o HTML da aplicação não carrega script de origem externa", () => {
    const html = ler("index.html");
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1] ?? "");
    const externos = scripts.filter((src) => /^(https?:)?\/\//i.test(src));
    expect(externos).toEqual([]);
  });

  it("o widget não injeta script em tempo de execução", () => {
    const codigo = readFileSync(WIDGET, "utf8");
    expect(codigo).not.toMatch(/createElement\(\s*['"]script['"]\s*\)/);
    expect(codigo).not.toMatch(/\.src\s*=\s*['"]https?:\/\//);
  });

  it("traz as paletas do Congo Grey Parrot", () => {
    const codigo = readFileSync(WIDGET, "utf8");
    expect(codigo).toMatch(/Congo Grey Parrot/);
    const paletas = codigo.split("\n").filter((linha) => /bg: '#[0-9a-fA-F]{6}'/.test(linha));
    expect(paletas.length).toBeGreaterThanOrEqual(2);
  });

  it("traz os filtros de cor, incluindo os de daltonismo", () => {
    const codigo = readFileSync(WIDGET, "utf8");
    expect(codigo).toMatch(/COLOR_FILTERS_SVG/);
    expect(codigo).toMatch(/daltonismo/i);
  });
});
