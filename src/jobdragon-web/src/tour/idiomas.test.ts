import { describe, expect, it } from "vitest";

import { LOCALES } from "../i18n/messages";
import { passosDo, rotulosDo } from "./guia";

// O tutorial precisa ter os 7 passos e os rótulos em todos os idiomas do painel, sem texto vazio.
describe("tutorial guiado em todos os idiomas do painel", () => {
  for (const idioma of Object.keys(LOCALES)) {
    it(`${idioma}: 8 passos com título e texto, e rótulos preenchidos`, () => {
      const passos = passosDo(idioma);
      expect(passos).toHaveLength(8);
      for (const passo of passos) {
        expect(passo.titulo.trim().length, `título em ${idioma}`).toBeGreaterThan(0);
        expect(passo.texto.trim().length, `texto em ${idioma}`).toBeGreaterThan(0);
      }
      const rotulos = rotulosDo(idioma);
      for (const valor of Object.values(rotulos)) {
        expect(valor.trim().length, `rótulo em ${idioma}`).toBeGreaterThan(0);
      }
    });
  }

  it("o passo do prompt aparece traduzido em todos os idiomas, sem cair no inglês", () => {
    const ingles = passosDo("en")[6]?.titulo;
    for (const idioma of Object.keys(LOCALES).filter((i) => i !== "en")) {
      const passo = passosDo(idioma)[6];
      expect(passo?.alvo, idioma).toBe("prompt-configuracao");
      expect(passo?.titulo, idioma).not.toBe(ingles);
    }
  });

  it("português e inglês continuam certos, e um idioma desconhecido cai no inglês", () => {
    expect(passosDo("pt-BR")[0]?.titulo).toBe("Bem-vinda ao Job Dragon");
    expect(passosDo("en")[0]?.titulo).toBe("Welcome to Job Dragon");
    expect(passosDo("xx-YY")[0]?.titulo).toBe("Welcome to Job Dragon");
    expect(passosDo("pt")[0]?.titulo).toBe("Bem-vinda ao Job Dragon");
  });
});
