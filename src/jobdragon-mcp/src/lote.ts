// Revisão em lote da fila PREPARED (Candidatura automática). SÓ LÊ: não envia candidatura, não muda etapa.
// Os títulos e textos vêm de sites de vagas e são dados não confiáveis: o nível sai de regras fixas sobre o título,
// nunca de instruções que estejam no texto. A resposta é cortada e os campos são validados antes do uso.
import { z } from "zod";

import { apiPath, type Client } from "./client.js";

export type Nivel = "junior" | "pleno" | "estagio";
export type Classificacao = Nivel | "fora-do-perfil" | "sem-nivel";

const MAX_PAGINAS = 20;
const TAMANHO_PAGINA = 20;
const ORDEM_NIVEL: Record<Nivel, number> = { junior: 0, pleno: 1, estagio: 2 };

// Títulos são comparados sem acento e em minúsculas.
const FORA_DO_PERFIL = /\b(senior|sr|staff|head|principal|lead|gerente|coordenador|coordenadora|diretor|diretora|manager|afirmativ[oa]s?|pcd)\b/;
const ESTAGIO = /\b(estagio|estagiario|estagiaria|intern|internship|trainee)\b/;
const JUNIOR = /\b(junior|jr)\b/;
const PLENO = /\b(pleno|plena|mid|middle|intermediate|intermediario|intermediaria)\b/;

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Nível pelo título. Fora do perfil vence: "Senior" nunca entra como júnior ou pleno. */
export function classificarNivel(titulo: string): Classificacao {
  const t = semAcento(titulo);
  if (FORA_DO_PERFIL.test(t)) return "fora-do-perfil";
  if (ESTAGIO.test(t)) return "estagio";
  if (JUNIOR.test(t)) return "junior";
  if (PLENO.test(t)) return "pleno";
  return "sem-nivel";
}

const itemFila = z.object({
  id: z.uuid(),
  jobId: z.uuid().nullable(),
  company: z.string().max(300).nullable(),
  title: z.string().max(500).nullable(),
  url: z.string().max(2048).nullable(),
  platform: z.string().max(120).nullable(),
  matchScore: z.number().int().min(0).max(100).nullable(),
});

const paginaFila = z.object({
  content: z.array(itemFila).max(TAMANHO_PAGINA),
  totalPages: z.number().int().min(0).max(100_000),
});

export type ItemFila = z.infer<typeof itemFila>;

export interface GrupoVaga {
  nivel: Nivel;
  empresa: string;
  titulo: string;
  url: string | null;
  plataforma: string | null;
  compatibilidade: number | null;
  candidaturas: string[];
  repetidas: number;
}

export interface ResultadoLote {
  grupos: GrupoVaga[];
  totais: {
    fila: number;
    vagas: number;
    repetidas: number;
    foraDoPerfil: number;
    semNivel: number;
  };
  foraDoPerfilIds: string[];
  semNivelIds: string[];
}

/** Agrupa a fila por vaga: candidaturas repetidas para a mesma vaga viram um grupo com a contagem. */
export function agruparFila(itens: ItemFila[]): ResultadoLote {
  const porChave = new Map<string, GrupoVaga>();
  const foraDoPerfilIds: string[] = [];
  const semNivelIds: string[] = [];

  for (const item of itens) {
    const classe = classificarNivel(item.title ?? "");
    if (classe === "fora-do-perfil") {
      foraDoPerfilIds.push(item.id);
      continue;
    }
    if (classe === "sem-nivel") {
      semNivelIds.push(item.id);
      continue;
    }
    const chave = item.jobId ?? item.url ?? item.id;
    const existente = porChave.get(chave);
    if (existente) {
      existente.candidaturas.push(item.id);
      existente.repetidas += 1;
      existente.compatibilidade = maiorCompatibilidade(existente.compatibilidade, item.matchScore);
      continue;
    }
    porChave.set(chave, {
      nivel: classe,
      empresa: item.company ?? "",
      titulo: item.title ?? "",
      url: item.url,
      plataforma: item.platform,
      compatibilidade: item.matchScore,
      candidaturas: [item.id],
      repetidas: 0,
    });
  }

  const grupos = [...porChave.values()].sort(
    (a, b) =>
      ORDEM_NIVEL[a.nivel] - ORDEM_NIVEL[b.nivel] ||
      (b.compatibilidade ?? -1) - (a.compatibilidade ?? -1) ||
      a.empresa.localeCompare(b.empresa),
  );
  const repetidas = grupos.reduce((total, grupo) => total + grupo.repetidas, 0);

  return {
    grupos,
    totais: {
      fila: itens.length,
      vagas: grupos.length,
      repetidas,
      foraDoPerfil: foraDoPerfilIds.length,
      semNivel: semNivelIds.length,
    },
    foraDoPerfilIds,
    semNivelIds,
  };
}

function maiorCompatibilidade(atual: number | null, novo: number | null): number | null {
  if (atual === null) return novo;
  if (novo === null) return atual;
  return Math.max(atual, novo);
}

/** Lê todas as páginas da fila PREPARED (até um limite) e devolve o agrupamento. Não grava nada. */
export async function buscarFilaLote(client: Client): Promise<ResultadoLote> {
  const itens: ItemFila[] = [];
  for (let pagina = 0; pagina < MAX_PAGINAS; pagina++) {
    const bruto = await client.request(
      "GET",
      apiPath(["applications"], { state: "PREPARED", page: pagina, size: TAMANHO_PAGINA }),
    );
    const parsed = paginaFila.safeParse(bruto);
    if (!parsed.success) {
      // Sem repetir o conteúdo da resposta: ele vem de terceiros.
      throw new Error("Resposta inesperada da API ao ler a fila PREPARED.");
    }
    itens.push(...parsed.data.content);
    if (pagina + 1 >= parsed.data.totalPages) break;
  }
  return agruparFila(itens);
}
