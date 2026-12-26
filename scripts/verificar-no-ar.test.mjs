import assert from "node:assert/strict";
import { test } from "node:test";
import { conferir } from "./verificar-no-ar.mjs";

const responde = (site, api, erros = 200) => async (url) => ({
  status: url.pathname === "/" ? site : url.pathname.endsWith("/erros") ? erros : api,
});
const rapido = { tentativas: 2, esperaMs: 0 };

test("no ar: site 200 e API pedindo login", async () => {
  assert.deepEqual(await conferir("https://exemplo.test", { ...rapido, buscar: responde(200, 401) }), []);
});

test("avisa quando a API cai, mesmo com o site no ar", async () => {
  const falhas = await conferir("https://exemplo.test", { ...rapido, buscar: responde(200, 502) });
  assert.deepEqual(falhas, ["API: esperado 401, veio 502"]);
});

test("avisa quando não há conexão", async () => {
  const buscar = async () => {
    throw new TypeError("sem rede");
  };
  assert.equal((await conferir("https://exemplo.test", { ...rapido, buscar })).length, 3);
});

test("uma falha passageira não dispara o alerta", async () => {
  let chamadas = 0;
  const normal = responde(200, 401);
  const buscar = async (url) => (++chamadas === 1 ? { status: 502 } : normal(url));
  assert.deepEqual(await conferir("https://exemplo.test", { ...rapido, buscar }), []);
});

test("avisa quando a API dá muitos erros, mesmo respondendo", async () => {
  const falhas = await conferir("https://exemplo.test", { ...rapido, buscar: responde(200, 401, 503) });
  assert.deepEqual(falhas, ["erros da API: esperado 200, veio 503"]);
});
