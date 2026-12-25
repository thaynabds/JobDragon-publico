import { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { ApiError, apiPath, createClient, MAX_RESPONSE_BYTES, type Client } from "./client.js";
import { ConfigError, loadConfig } from "./config.js";
import { buildServer } from "./server.js";
import { formatResult, MAX_OUTPUT_CHARS, needsConfirmation, TOOLS, UNTRUSTED_NOTE } from "./tools.js";

const TOKEN = "jobdragon_" + "a".repeat(43);
const ID = "3f2b7c1e-9d4a-4b8e-8f00-1234567890ab";

describe("configuração", () => {
  it("aceita só a API local por HTTP ou remota por HTTPS com liberação", () => {
    expect(loadConfig({ JOBDRAGON_TOKEN: TOKEN })).toEqual({
      apiUrl: "http://127.0.0.1:8080",
      token: TOKEN,
    });
    expect(
      loadConfig({
        JOBDRAGON_TOKEN: TOKEN,
        JOBDRAGON_API_URL: "http://localhost:9090/",
      }).apiUrl,
    ).toBe("http://localhost:9090");
    expect(
      loadConfig({
        JOBDRAGON_TOKEN: TOKEN,
        JOBDRAGON_API_URL: "https://jobdragon.example.com",
        JOBDRAGON_ALLOW_REMOTE: "1",
      }).apiUrl,
    ).toBe("https://jobdragon.example.com");
    for (const url of [
      "http://evil.example.com",
      "https://evil.example.com",
      "http://127.0.0.1.evil.com",
      "http://user:pass@127.0.0.1:8080",
      "file:///etc/passwd",
      "http://127.0.0.1:8080/?x=1",
    ]) {
      expect(
        () =>
          loadConfig({
            JOBDRAGON_TOKEN: TOKEN,
            JOBDRAGON_API_URL: url,
          }),
        url,
      ).toThrow(ConfigError);
    }
  });

  it("recusa token ausente ou malformado sem repetir o valor no erro", () => {
    const secret = "jobdragon_segredo-curto";
    try {
      loadConfig({ JOBDRAGON_TOKEN: secret });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError);
      expect(String((error as Error).message)).not.toContain(secret);
    }
    expect(() => loadConfig({})).toThrow(ConfigError);
  });
});

describe("token em arquivo", () => {
  it("lê o token de um arquivo 600 e recusa arquivo legível por outras contas", () => {
    const dir = mkdtempSync(join(tmpdir(), "jobdragon-mcp-"));
    try {
      const file = join(dir, "token");
      writeFileSync(file, TOKEN + "\n");
      chmodSync(file, 0o600);
      expect(loadConfig({ JOBDRAGON_TOKEN_FILE: file }).token).toBe(TOKEN);
      chmodSync(file, 0o644);
      expect(() => loadConfig({ JOBDRAGON_TOKEN_FILE: file })).toThrow("chmod 600");
      expect(() => loadConfig({ JOBDRAGON_TOKEN_FILE: join(dir, "nao-existe") })).toThrow(ConfigError);
      writeFileSync(file, "x".repeat(1000));
      chmodSync(file, 0o600);
      expect(() => loadConfig({ JOBDRAGON_TOKEN_FILE: file })).toThrow("arquivo pequeno");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("cliente da API", () => {
  it("codifica cada segmento: um id com ../ não muda de rota", () => {
    expect(apiPath(["applications", "../tokens", "notes"])).toBe("/api/v1/applications/..%2Ftokens/notes");
    expect(apiPath(["jobs"], { page: 0, sourceId: undefined, size: 20 })).toBe("/api/v1/jobs?page=0&size=20");
  });

  it("envia o token só no cabeçalho, sem seguir redirecionamento", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));
    await createClient({ apiUrl: "http://127.0.0.1:8080", token: TOKEN }, fetchImpl).request("GET", "/api/v1/profiles");
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe("http://127.0.0.1:8080/api/v1/profiles");
    expect(init.redirect).toBe("error");
    expect(init.headers.Authorization).toBe(`Bearer ${TOKEN}`);
  });

  const failure = (promise: Promise<unknown>): Promise<ApiError> =>
    promise.then(
      () => {
        throw new Error("esperava erro");
      },
      (error: unknown) => error as ApiError,
    );

  it("erros não vazam o token e respostas gigantes são recusadas", async () => {
    const client = (response: Response | Error) =>
      createClient(
        { apiUrl: "http://127.0.0.1:8080", token: TOKEN },
        vi.fn().mockImplementation(() => (response instanceof Error ? Promise.reject(response) : Promise.resolve(response))),
      );
    const unauthorized = await failure(
      client(
        new Response(JSON.stringify({ code: "invalid_token", detail: TOKEN }), {
          status: 401,
        }),
      ).request("GET", "/api/v1/profiles"),
    );
    expect(unauthorized.status).toBe(401);
    expect(unauthorized.message).not.toContain(TOKEN);
    const offline = await failure(client(new TypeError(`fetch failed ${TOKEN}`)).request("GET", "/api/v1/profiles"));
    expect(offline.code).toBe("unreachable");
    expect(offline.message).not.toContain(TOKEN);
    const huge = await failure(client(new Response("x".repeat(MAX_RESPONSE_BYTES + 1), { status: 200 })).request("GET", "/api/v1/jobs"));
    expect(huge.code).toBe("too_large");
    await expect(client(new Response("{}")).request("GET", "/outra/rota")).rejects.toThrow("Caminho de API inválido");
  });
});

describe("ferramentas", () => {
  const byName = Object.fromEntries(TOOLS.map((tool) => [tool.name, tool]));

  it("só as exclusões listadas apagam dados, e cada uma pede confirmação; nenhuma mexe em tokens ou senha", () => {
    const exclusoes = ["jobdragon_fonte_excluir", "jobdragon_concurso_excluir"];
    expect(TOOLS.length).toBeGreaterThanOrEqual(17);
    for (const tool of TOOLS) {
      expect(tool.name).toMatch(/^jobdragon_[a-z_]+$/);
      if (exclusoes.includes(tool.name)) {
        expect(needsConfirmation(tool), tool.name).toBe(true);
        continue;
      }
      expect(tool.name).not.toMatch(/apagar|excluir|delete|remover|token|senha/);
    }
    for (const nome of exclusoes) {
      expect(TOOLS.some((tool) => tool.name === nome), nome).toBe(true);
    }
  });

  it("fila em lote só lê: somente leitura, sem URL externa e sem pedir confirmação (#lote)", () => {
    const lote = byName["jobdragon_fila_lote"];
    if (!lote) throw new Error("ferramenta jobdragon_fila_lote não registrada");
    expect(lote.readOnly).toBe(true);
    expect(lote.openWorld).toBeUndefined();
    expect(needsConfirmation(lote)).toBe(false);
  });

  it("fila de revisão lê as candidaturas RECOMMENDED pela rota de candidaturas (não pela rota antiga, que dava não encontrado)", async () => {
    const chamadas: string[] = [];
    const client = {
      async request(method: string, path: string) {
        chamadas.push(`${method} ${path}`);
        return { content: [], totalPages: 0 };
      },
    } as unknown as Client;
    const revisao = byName["jobdragon_revisao"];
    if (!revisao) throw new Error("ferramenta jobdragon_revisao não registrada");
    await revisao.run(client, {});
    expect(chamadas).toHaveLength(1);
    expect(chamadas[0]).toMatch(/^GET \/api\/v1\/applications\?/);
    expect(chamadas[0]).toContain("state=RECOMMENDED");
  });

  it("ferramenta que abre URL escolhida pelo modelo pede confirmação e avisa o cliente (openWorldHint)", async () => {
    for (const name of ["jobdragon_ler_vaga_do_link", "jobdragon_ler_link_documento"]) {
      expect(needsConfirmation(byName[name]!)).toBe(true);
    }
    expect(needsConfirmation(byName.jobdragon_resumo!)).toBe(false);
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    await buildServer({ request: vi.fn() } as unknown as Client, "teste").connect(serverSide);
    const mcp = new McpClient({ name: "teste", version: "1" });
    await mcp.connect(clientSide);
    const { tools } = await mcp.listTools();
    const hint = (n: string) => tools.find((t) => t.name === n)?.annotations?.openWorldHint;
    expect(hint("jobdragon_ler_vaga_do_link")).toBe(true);
    expect(hint("jobdragon_resumo")).toBe(false);
    await mcp.close();
  });

  it("valida ids, URLs, enums e tamanhos", () => {
    expect(byName.jobdragon_ver_vaga!.schema.safeParse({ id: "../tokens" }).success).toBe(false);
    expect(byName.jobdragon_ver_vaga!.schema.safeParse({ id: ID }).success).toBe(true);
    expect(
      byName.jobdragon_cadastrar_vaga!.schema.safeParse({
        empresa: "A",
        cargo: "B",
        url: "javascript:alert(1)",
      }).success,
    ).toBe(false);
    expect(
      byName.jobdragon_cadastrar_vaga!.schema.safeParse({
        empresa: "A",
        cargo: "B",
        descricao: "x".repeat(20_001),
      }).success,
    ).toBe(false);
    expect(
      byName.jobdragon_atualizar_etapa!.schema.safeParse({
        id: ID,
        etapa: "DELETED",
        evidencia: "x",
        confianca: 0.5,
      }).success,
    ).toBe(false);
    expect(
      byName.jobdragon_atualizar_etapa!.schema.safeParse({
        id: ID,
        etapa: "SCREENING",
        evidencia: "x",
        confianca: 2,
      }).success,
    ).toBe(false);
    expect(
      byName.jobdragon_cadastrar_fontes!.schema.safeParse({
        perfilIds: [ID],
        frequenciaMinutos: 120,
        fontes: [{ nome: "x", tipo: "GREENHOUSE", identificador: "../etc" }],
      }).success,
    ).toBe(false);
  });

  it("ligar fontes só aceita ids de fonte (UUID) e true/false, e chama o lote da API", async () => {
    const request = vi.fn().mockResolvedValue([]);
    const client: Client = { request };
    expect(byName.jobdragon_ligar_fontes!.schema.safeParse({ ids: ["../../me"], ativa: true }).success).toBe(false);
    expect(byName.jobdragon_ligar_fontes!.schema.safeParse({ ids: [ID], ativa: "sim" }).success).toBe(false);
    expect(byName.jobdragon_ligar_fontes!.schema.safeParse({ ids: [], ativa: true }).success).toBe(false);
    await byName.jobdragon_ligar_fontes!.run(client, { ids: [ID], ativa: false } as never);
    expect(request).toHaveBeenCalledWith("POST", "/api/v1/sources/bulk-update", { sourceIds: [ID], enabled: false });
  });

  it("mudança de etapa sempre entra como agente e cadastro usa chave de idempotência", async () => {
    const request = vi.fn().mockResolvedValue({});
    const client: Client = { request };
    await byName.jobdragon_atualizar_etapa!.run(client, {
      id: ID,
      etapa: "SCREENING",
      evidencia: "E-mail",
      confianca: 0.6,
    } as never);
    expect(request).toHaveBeenCalledWith(
      "POST",
      `/api/v1/applications/${ID}/transitions`,
      expect.objectContaining({
        source: "AGENT",
        toState: "SCREENING",
        confidence: 0.6,
      }),
    );
    await byName.jobdragon_registrar_candidatura!.run(client, {
      empresa: "Acme",
      cargo: "Dev",
    } as never);
    expect(request.mock.calls[1]![3]).toEqual({
      "Idempotency-Key": expect.stringMatching(/^mcp-[0-9a-f-]{36}$/),
    });
  });

  it("registrar contato nunca muda a etapa e valida e-mail e link (#108)", async () => {
    const tool = byName.jobdragon_registrar_contato!;
    expect(
      tool.schema.safeParse({
        id: ID,
        papel: "RECRUITER",
        nome: "Ana",
        email: "sem-arroba",
      }).success,
    ).toBe(false);
    expect(
      tool.schema.safeParse({
        id: ID,
        papel: "RECRUITER",
        nome: "Ana",
        linkedin: "javascript:alert(1)",
      }).success,
    ).toBe(false);
    expect(tool.schema.safeParse({ id: ID, papel: "CEO", nome: "Ana" }).success).toBe(false);
    const request = vi.fn().mockResolvedValue({});
    await tool.run({ request }, {
      id: ID,
      papel: "RECRUITER",
      nome: "Ana",
      email: "ana@empresa.test",
    } as never);
    expect(request).toHaveBeenCalledWith(
      "POST",
      `/api/v1/applications/${ID}/contacts`,
      expect.objectContaining({
        contacted: false,
        role: "RECRUITER",
        name: "Ana",
      }),
    );
  });

  it("vagas parecidas limita a faixa e favoritar usa PUT na vaga (#110)", async () => {
    expect(
      byName.jobdragon_vagas_parecidas!.schema.safeParse({
        semelhancaMinima: 101,
      }).success,
    ).toBe(false);
    expect(byName.jobdragon_vagas_parecidas!.schema.safeParse({ base: "TODAS" }).success).toBe(false);
    expect(
      byName.jobdragon_favoritar_vaga!.schema.safeParse({
        id: "../x",
        favorita: true,
      }).success,
    ).toBe(false);
    const request = vi.fn().mockResolvedValue({});
    await byName.jobdragon_vagas_parecidas!.run({ request }, {
      base: "APPLIED",
      semelhancaMinima: 40,
      limite: 5,
    } as never);
    expect(request).toHaveBeenCalledWith("GET", "/api/v1/jobs/similar?basis=APPLIED&minScore=40&limit=5");
    await byName.jobdragon_favoritar_vaga!.run({ request }, {
      id: ID,
      favorita: true,
    } as never);
    expect(request).toHaveBeenLastCalledWith("PUT", `/api/v1/jobs/${ID}/favorite`, { favorite: true });
  });

  it("ler vaga do link só aceita http(s) e não grava (#114)", async () => {
    const tool = byName.jobdragon_ler_vaga_do_link!;
    expect(tool.readOnly).toBe(true);
    expect(tool.schema.safeParse({ url: "file:///etc/passwd" }).success).toBe(false);
    const request = vi.fn().mockResolvedValue({});
    await tool.run({ request }, { url: "https://empresa.test/vagas/1" } as never);
    expect(request).toHaveBeenCalledWith("POST", "/api/v1/jobs/from-link", { url: "https://empresa.test/vagas/1" });
  });

  it("respostas e revisão só leem, com ids validados (#115)", async () => {
    expect(byName.jobdragon_respostas_para_vaga!.readOnly).toBe(true);
    expect(byName.jobdragon_revisar_candidatura!.schema.safeParse({ vagaId: "../x", perfilId: ID }).success).toBe(false);
    const request = vi.fn().mockResolvedValue({});
    await byName.jobdragon_revisar_candidatura!.run({ request }, { vagaId: ID, perfilId: ID } as never);
    expect(request).toHaveBeenCalledWith("GET", `/api/v1/jobs/${ID}/assist/review?profileId=${ID}`);
  });

  it("ferramentas de currículo e carreira só leem (#118)", async () => {
    for (const name of ["jobdragon_curriculo", "jobdragon_carta", "jobdragon_preparar_entrevista", "jobdragon_mercado"]) {
      expect(byName[name]!.readOnly).toBe(true);
    }
    expect(byName.jobdragon_curriculo!.schema.safeParse({ perfilId: "../tokens" }).success).toBe(false);
    const request = vi.fn().mockResolvedValue([]);
    await byName.jobdragon_curriculo!.run({ request }, { perfilId: ID, vagaId: ID } as never);
    expect(request).toHaveBeenCalledWith("GET", `/api/v1/profiles/${ID}/resume?jobId=${ID}`);
    await byName.jobdragon_mercado!.run({ request }, { cargo: "java" } as never);
    expect(request).toHaveBeenCalledWith("GET", "/api/v1/career/salary?title=java");
  });

  it("ler documento recebe conteúdo, nunca caminho, e envia multipart (#124)", async () => {
    const tool = byName.jobdragon_ler_documento!;
    expect(tool.readOnly).toBe(true);
    expect(tool.schema.safeParse({ nomeArquivo: "x.pdf", conteudoBase64: "/home/x/.ssh/id_rsa; rm -rf" }).success).toBe(false);
    const request = vi.fn().mockResolvedValue({});
    await tool.run({ request }, { nomeArquivo: "cert.pdf", conteudoBase64: Buffer.from("%PDF-1.7 teste").toString("base64") } as never);
    const [method, path, body] = request.mock.calls[0]!;
    expect([method, path]).toEqual(["POST", "/api/v1/documents/read"]);
    expect(body).toBeInstanceOf(FormData);
    await expect(tool.run({ request }, { nomeArquivo: "vazio.pdf", conteudoBase64: "" } as never)).rejects.toThrow("5 MB");

    const add = byName.jobdragon_adicionar_item_perfil!;
    expect(add.schema.safeParse({ perfilId: ID, tipo: "HACK", titulo: "x" }).success).toBe(false);
    expect(add.schema.safeParse({ perfilId: ID, tipo: "COURSE", titulo: "Git", fim: "15/10/2026" }).success).toBe(false);
    await add.run({ request }, { perfilId: ID, tipo: "COURSE", titulo: "Git", cargaHoraria: 8 } as never);
    expect(request).toHaveBeenLastCalledWith("POST", `/api/v1/profiles/${ID}/entries`, expect.objectContaining({ kind: "COURSE", title: "Git", hours: 8 }));
  });

  it("envia FormData sem Content-Type JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const client = createClient({ apiUrl: "http://127.0.0.1:8080", token: "jobdragon_" + "a".repeat(43) } as never, fetchImpl as never);
    const form = new FormData();
    form.append("file", new Blob(["x"]), "a.txt");
    await client.request("POST", "/api/v1/documents/read", form);
    const init = fetchImpl.mock.calls[0]![1] as RequestInit;
    expect(init.body).toBe(form);
    expect((init.headers as Record<string, string>)["Content-Type"]).toBeUndefined();
  });

  it("marca os dados como não confiáveis e corta respostas longas", () => {
    expect(formatResult({ a: 1 })).toContain(UNTRUSTED_NOTE);
    const long = formatResult({ texto: "x".repeat(MAX_OUTPUT_CHARS * 2) });
    expect(long.length).toBeLessThan(MAX_OUTPUT_CHARS + 100);
    expect(long).toContain("resposta cortada");
  });
});

describe("servidor MCP de ponta a ponta (em memória)", () => {
  it("lista as ferramentas e responde chamadas, com erro legível para argumentos inválidos", async () => {
    const request = vi.fn().mockResolvedValue({ jobsFound: 3 });
    const server = buildServer({ request }, "0.3.0");
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new McpClient({ name: "teste", version: "1.0.0" });
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toContain("jobdragon_resumo");
    expect(tools.filter((t) => t.annotations?.destructiveHint).map((t) => t.name).sort()).toEqual([
      "jobdragon_concurso_excluir",
      "jobdragon_fonte_excluir",
    ]);
    expect(tools.find((t) => t.name === "jobdragon_resumo")!.annotations?.readOnlyHint).toBe(true);

    const result = await client.callTool({
      name: "jobdragon_resumo",
      arguments: {},
    });
    expect(JSON.stringify(result.content)).toContain("jobsFound");
    expect(request).toHaveBeenCalledWith("GET", "/api/v1/dashboard/summary");

    const invalid = await client.callTool({
      name: "jobdragon_ver_vaga",
      arguments: { id: "../tokens" },
    });
    expect(invalid.isError).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);

    request.mockRejectedValueOnce(new ApiError(404, "not_found", "Vaga não encontrado"));
    const missing = await client.callTool({
      name: "jobdragon_ver_vaga",
      arguments: { id: ID },
    });
    expect(missing.isError).toBe(true);
    expect(JSON.stringify(missing.content)).toContain("not_found");
    await client.close();
  });
});

describe("assistentes por MCP", () => {
  it("devolve roteiro com as regras e não chama a API", async () => {
    const ferramenta = TOOLS.find((t) => t.name === "jobdragon_assistente");
    expect(ferramenta).toBeDefined();
    const resultado = (await ferramenta!.run(undefined as never, { assistente: "entrevista", dados: { cargo: "Dev" } } as never)) as { regras: string[]; dadosInformados: Record<string, string> };
    expect(resultado.regras.join(" ")).toContain("Nunca invente");
    expect(resultado.dadosInformados.cargo).toBe("Dev");
  });

  it("recusa assistente desconhecido", () => {
    const ferramenta = TOOLS.find((t) => t.name === "jobdragon_assistente");
    expect(ferramenta!.schema.safeParse({ assistente: "apagar_tudo" }).success).toBe(false);
  });
});

describe("e-mail pela IA", () => {
  it("o roteiro proíbe apagar e enviar", async () => {
    const ferramenta = TOOLS.find((t) => t.name === "jobdragon_assistente");
    const r = (await ferramenta!.run(undefined as never, { assistente: "acompanhar_email" } as never)) as { objetivo: string };
    expect(r.objetivo).toContain("nunca apague");
    expect(r.objetivo).toContain("Só leia");
  });
});

describe("concursos, hackathons e áreas", () => {
  const ferramenta = (nome: string) => TOOLS.find((t) => t.name === nome)!;

  it("cadastrar concurso pede confirmação; consultas não", () => {
    expect(needsConfirmation(ferramenta("jobdragon_concurso_criar"))).toBe(true);
    expect(needsConfirmation(ferramenta("jobdragon_concurso_preencher"))).toBe(false);
    expect(needsConfirmation(ferramenta("jobdragon_areas_listar"))).toBe(false);
  });

  it("filtra por tipo e área na consulta e aceita só valores fechados", async () => {
    const request = vi.fn().mockResolvedValue([]);
    const client: Client = { request };
    await ferramenta("jobdragon_listar_concursos").run(client, { tipo: "HACKATHON", area: "TI.DEV" } as never);
    expect(request).toHaveBeenLastCalledWith("GET", "/api/v1/contests?kind=HACKATHON&area=TI.DEV");
    const schema = ferramenta("jobdragon_listar_concursos").schema;
    expect(schema.safeParse({ tipo: "LOTERIA" }).success).toBe(false);
    expect(schema.safeParse({ tipo: "BOOTCAMP", area: "SAUDE" }).success).toBe(true);
  });

  it("preenchimento usa o perfil informado e não envia nada", async () => {
    const request = vi.fn().mockResolvedValue([]);
    const client: Client = { request };
    const perfilId = "3f2b7c1e-9d4a-4b8e-8f00-1234567890ab";
    const concursoId = "5a1d2c3e-4f5a-4b6c-8d7e-0123456789ab";
    await ferramenta("jobdragon_concurso_preencher").run(client, { concursoId, perfilId } as never);
    expect(request).toHaveBeenCalledWith("GET", `/api/v1/contests/${concursoId}/prefill?profileId=${perfilId}`);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("cadastro monta o corpo com os nomes da API", async () => {
    const request = vi.fn().mockResolvedValue({});
    const client: Client = { request };
    await ferramenta("jobdragon_concurso_criar").run(client, {
      nome: "Hackathon Teste",
      tipo: "HACKATHON",
      areas: ["TI.DEV.BACK"],
    } as never);
    expect(request).toHaveBeenCalledWith("POST", "/api/v1/contests", expect.objectContaining({
      name: "Hackathon Teste",
      kind: "HACKATHON",
      areas: ["TI.DEV.BACK"],
    }));
  });
});

describe("atualização e verificação de concursos", () => {
  const ferramenta = (nome: string) => TOOLS.find((t) => t.name === nome)!;
  const atual = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Concurso Saúde",
    organ: "Prefeitura",
    board: "Banca X",
    notice: "Edital 1",
    roleName: "Enfermeiro",
    stateCode: "SP",
    city: "Campinas",
    registration: "123456",
    searchName: "Ana Silva",
    validUntil: "2027-03-01",
    notes: "Prova em março",
    stages: [{ name: "Inscrição", date: "2027-02-01" }],
    kind: "CONCURSO",
    areas: ["SAUDE.ENF"],
    watches: [{ id: "w1" }],
  };

  it("atualizar lê o concurso, muda só o campo pedido e mantém os outros", async () => {
    const request = vi.fn().mockResolvedValueOnce(atual).mockResolvedValueOnce({ ok: true });
    const client: Client = { request };
    await ferramenta("jobdragon_concurso_atualizar").run(client, {
      concursoId: atual.id,
      cargo: "Técnico de enfermagem",
    } as never);
    expect(request).toHaveBeenNthCalledWith(1, "GET", `/api/v1/contests/${atual.id}`);
    const [metodo, caminho, corpo] = request.mock.calls[1] as [string, string, Record<string, unknown>];
    expect(metodo).toBe("PUT");
    expect(caminho).toBe(`/api/v1/contests/${atual.id}`);
    expect(corpo).toMatchObject({
      name: "Concurso Saúde",
      roleName: "Técnico de enfermagem",
      registration: "123456",
      searchName: "Ana Silva",
      validUntil: "2027-03-01",
      notes: "Prova em março",
      stages: atual.stages,
      kind: "CONCURSO",
      areas: ["SAUDE.ENF"],
    });
    expect(corpo).not.toHaveProperty("watches");
  });

  it("atualizar perfil lê a versão atual, envia só o campo pedido por PATCH", async () => {
    const perfilId = "11111111-2222-4333-8444-555555555555";
    const request = vi
      .fn()
      .mockResolvedValueOnce({ id: perfilId, version: 7, name: "Perfil", headline: "Antigo", skills: [{ name: "Java" }] })
      .mockResolvedValueOnce({ ok: true });
    const client: Client = { request };
    await ferramenta("jobdragon_perfil_atualizar").run(client, { perfilId, titulo: "Novo título" } as never);
    expect(request).toHaveBeenNthCalledWith(1, "GET", `/api/v1/profiles/${perfilId}`);
    const [metodo, caminho, corpo] = request.mock.calls[1] as [string, string, Record<string, unknown>];
    expect(metodo).toBe("PATCH");
    expect(caminho).toBe(`/api/v1/profiles/${perfilId}`);
    expect(corpo).toEqual({ version: 7, headline: "Novo título" });
    expect(corpo).not.toHaveProperty("skills");
  });

  it("atualizar perfil valida senioridade e pontuação antes de qualquer chamada", () => {
    const perfilId = "11111111-2222-4333-8444-555555555555";
    expect(ferramenta("jobdragon_perfil_atualizar").schema.safeParse({ perfilId, senioridade: "GURU" }).success).toBe(false);
    expect(ferramenta("jobdragon_perfil_atualizar").schema.safeParse({ perfilId, pontuacaoMinima: 101 }).success).toBe(false);
    expect(ferramenta("jobdragon_perfil_atualizar").schema.safeParse({ perfilId, areas: ["x".repeat(41)] }).success).toBe(false);
    expect(ferramenta("jobdragon_perfil_atualizar").schema.safeParse({ perfilId, senioridade: "SENIOR" }).success).toBe(true);
  });

  it("atualizar valida o código do estado e o tipo antes de qualquer chamada", () => {
    expect(ferramenta("jobdragon_concurso_atualizar").schema.safeParse({ concursoId: atual.id, uf: "sp" }).success).toBe(false);
    expect(ferramenta("jobdragon_concurso_atualizar").schema.safeParse({ concursoId: atual.id, tipo: "FEIRA" }).success).toBe(false);
  });

  it("fontes de concursos: cadastrar envia a frequência em horas e valida o intervalo antes da chamada", async () => {
    const request = vi.fn().mockResolvedValue({ id: "f1" });
    const client: Client = { request };
    await ferramenta("jobdragon_fontes_concursos_cadastrar").run(client, {
      nome: "Devpost", tipo: "HACKATHON", url: "https://devpost.com/hackathons", frequenciaHoras: 24,
    } as never);
    expect(request).toHaveBeenCalledWith("POST", "/api/v1/contest-sources", {
      name: "Devpost", kind: "HACKATHON", url: "https://devpost.com/hackathons", frequencyHours: 24, enabled: undefined,
    });
    const schema = ferramenta("jobdragon_fontes_concursos_cadastrar").schema;
    expect(schema.safeParse({ nome: "x", url: "https://a.org", frequenciaHoras: 5 }).success).toBe(false);
    expect(schema.safeParse({ nome: "x", url: "https://a.org", frequenciaHoras: 169 }).success).toBe(false);
    expect(schema.safeParse({ nome: "x", url: "não é url", frequenciaHoras: 24 }).success).toBe(false);
    expect(schema.safeParse({ nome: "x", url: "https://a.org", frequenciaHoras: 168 }).success).toBe(true);
  });

  it("fontes de concursos: atualizar muda só os campos enviados e pausar não apaga nada", async () => {
    const fonteId = "11111111-2222-4333-8444-555555555555";
    const request = vi.fn().mockResolvedValue({});
    const client: Client = { request };
    await ferramenta("jobdragon_fontes_concursos_atualizar").run(client, { fonteId, ativa: false } as never);
    expect(request).toHaveBeenLastCalledWith("PATCH", `/api/v1/contest-sources/${fonteId}`, {
      name: undefined, frequencyHours: undefined, enabled: false,
    });
    await ferramenta("jobdragon_fonte_excluir").run(client, { fonteId } as never);
    expect(request).toHaveBeenLastCalledWith("DELETE", `/api/v1/contest-sources/${fonteId}`);
    await ferramenta("jobdragon_concurso_excluir").run(client, { concursoId: fonteId } as never);
    expect(request).toHaveBeenLastCalledWith("DELETE", `/api/v1/contests/${fonteId}`);
    for (const nome of ["jobdragon_fontes_concursos_cadastrar", "jobdragon_fontes_concursos_atualizar"]) {
      expect(needsConfirmation(ferramenta(nome))).toBe(true);
    }
    expect(needsConfirmation(ferramenta("jobdragon_fontes_concursos_listar"))).toBe(false);
  });

  it("ocultar vaga manda os ids para a rota de ocultar e exige confirmação", async () => {
    const vagaIds = ["11111111-2222-4333-8444-555555555555"];
    const request = vi.fn().mockResolvedValue({ hidden: 1 });
    await ferramenta("jobdragon_vaga_ocultar").run({ request }, { vagaIds } as never);
    expect(request).toHaveBeenCalledWith("POST", "/api/v1/jobs/ocultar", { ids: vagaIds });
    expect(needsConfirmation(ferramenta("jobdragon_vaga_ocultar"))).toBe(true);
    expect(ferramenta("jobdragon_vaga_ocultar").schema.safeParse({ vagaIds: [] }).success).toBe(false);
  });

  it("criar perfil valida a senioridade e envia só os campos informados", async () => {
    const request = vi.fn().mockResolvedValue({ id: "p1" });
    await ferramenta("jobdragon_perfil_criar").run({ request }, { nome: "Dados", senioridade: "JUNIOR" } as never);
    expect(request).toHaveBeenCalledWith("POST", "/api/v1/profiles", {
      name: "Dados", seniority: "JUNIOR", objective: undefined, desiredTitles: undefined, areas: undefined, locations: undefined,
    });
    expect(ferramenta("jobdragon_perfil_criar").schema.safeParse({ nome: "x", senioridade: "GURU" }).success).toBe(false);
    expect(needsConfirmation(ferramenta("jobdragon_perfil_criar"))).toBe(true);
  });

  it("anexar documento recusa laudo médico e nome com barra, e envia tipo e arquivo como multipart", async () => {
    const perfilId = "11111111-2222-4333-8444-555555555555";
    const schema = ferramenta("jobdragon_perfil_enviar_documento").schema;
    const base = { perfilId, conteudoBase64: "aGVsbG8=" };
    expect(schema.safeParse({ ...base, tipo: "MEDICAL_REPORT", nomeArquivo: "laudo.pdf" }).success).toBe(false);
    expect(schema.safeParse({ ...base, tipo: "CERTIFICATE", nomeArquivo: "../../etc/passwd" }).success).toBe(false);
    const request = vi.fn().mockResolvedValue({ id: "d1" });
    await ferramenta("jobdragon_perfil_enviar_documento").run({ request }, { ...base, tipo: "CERTIFICATE", nomeArquivo: "curso.pdf" } as never);
    const [metodo, caminho, corpo] = request.mock.calls[0] as [string, string, FormData];
    expect(metodo).toBe("POST");
    expect(caminho).toBe(`/api/v1/profiles/${perfilId}/documents`);
    expect(corpo).toBeInstanceOf(FormData);
    expect(corpo.get("kind")).toBe("CERTIFICATE");
    expect(needsConfirmation(ferramenta("jobdragon_perfil_enviar_documento"))).toBe(true);
  });

  it("verificar faz a varredura agora e exige confirmação", async () => {
    const request = vi.fn().mockResolvedValue({ pages: 2, changed: 1, documents: 0, matches: 0, unread: 1 });
    const client: Client = { request };
    await ferramenta("jobdragon_concurso_verificar").run(client, { concursoId: atual.id } as never);
    expect(request).toHaveBeenCalledWith("POST", `/api/v1/contests/${atual.id}/scan`);
    expect(needsConfirmation(ferramenta("jobdragon_concurso_verificar"))).toBe(true);
  });
});
