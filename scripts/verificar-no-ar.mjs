// Confere se o site e a API respondem; usado pelo workflow no-ar.yml. Sai com código 1 quando estão fora.
// Uso: node scripts/verificar-no-ar.mjs [https://endereco]
import { pathToFileURL } from "node:url";

// A API sem login responde 401: prova que ela está de pé. Com a API caída, o Nginx responde 502.
export const ALVOS = [
  { nome: "site", caminho: "/", esperado: 200 },
  { nome: "API", caminho: "/api/v1/health", esperado: 401 },
];

export async function conferir(base, { buscar = fetch, tentativas = 3, esperaMs = 60_000 } = {}) {
  const falhas = [];
  for (const { nome, caminho, esperado } of ALVOS) {
    let visto;
    for (let n = 1; n <= tentativas; n++) {
      try {
        const resposta = await buscar(new URL(caminho, base), { redirect: "manual", signal: AbortSignal.timeout(20_000) });
        visto = resposta.status;
      } catch (erro) {
        visto = erro.name;
      }
      if (visto === esperado) break;
      if (n < tentativas) await new Promise((pronto) => setTimeout(pronto, esperaMs));
    }
    if (visto !== esperado) falhas.push(`${nome}: esperado ${esperado}, veio ${visto}`);
  }
  return falhas;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const falhas = await conferir(process.argv[2] ?? "https://jobdragon.works");
  for (const falha of falhas) console.log(`::error::Job Dragon fora do ar. ${falha}`);
  if (!falhas.length) console.log("NO_AR_OK");
  process.exitCode = falhas.length ? 1 : 0;
}
