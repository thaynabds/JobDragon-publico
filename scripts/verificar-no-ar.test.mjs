import assert from "node:assert/strict";
import { test } from "node:test";
import { conferir } from "./verificar-no-ar.mjs";

const responde = (site, api) => async (url) => ({ status: url.pathname === "/" ? site : api });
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
  assert.equal((await conferir("https://exemplo.test", { ...rapido, buscar })).length, 2);
});

test("uma falha passageira não dispara o alerta", async () => {
  let chamadas = 0;
  const buscar = async (url) => ({ status: ++chamadas === 1 ? 502 : url.pathname === "/" ? 200 : 401 });
  assert.deepEqual(await conferir("https://exemplo.test", { ...rapido, buscar }), []);
});
