// Candidatura Automática: fila das vagas prontas para enviar, com um clique para cada uma (ou "Próxima" para ir uma a
// uma), mais a liga do envio automático e o passo a passo da extensão que faz o preenchimento e o envio.
// As vagas já abertas ficam marcadas (guardadas neste navegador) e podem ser tiradas da fila em lote.
import { useState } from "react";
import { Link } from "react-router";

import { api } from "../api/endpoints";
import { Badge, Button, Card, Loading, Notice } from "../components/ui";
import { useI18n } from "../i18n/I18nContext";
import { useAsync } from "../utils/useAsync";
import { candidatarAVaga, enderecoDeCandidatura } from "./candidatar";
import { EnvioAutomaticoSection } from "./EnvioAutomaticoSection";
import { InstalarExtensao } from "./InstalarExtensao";

/** Limite de ids por chamada de lote na API. */
const LOTE_MAX = 100;
const CHAVE_ABERTAS = "jobdragon.candidaturaAutomatica.abertas";
const LIMITE_GUARDADAS = 2000;

/** Ids das vagas já abertas, lidos do navegador. Só guardam o id da candidatura, nunca dados pessoais. */
function lerAbertas(): Set<string> {
  try {
    const valor: unknown = JSON.parse(window.localStorage.getItem(CHAVE_ABERTAS) ?? "[]");
    return new Set(Array.isArray(valor) ? valor.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

function salvarAbertas(abertas: Set<string>) {
  try {
    window.localStorage.setItem(CHAVE_ABERTAS, JSON.stringify([...abertas].slice(-LIMITE_GUARDADAS)));
  } catch {
    // Sem armazenamento (navegador bloqueado): a marcação vale só nesta tela.
  }
}

export function CandidaturaAutomaticaPage() {
  const { t, errorMessage } = useI18n();
  const fila = useAsync(() => api.applications({ state: "PREPARED", size: 100 }).then((r) => r.data), []);
  const [abertas, setAbertas] = useState<Set<string>>(lerAbertas);
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "error" | "success" | "info"; text: string } | null>(null);
  const itens = fila.data?.content ?? [];
  const pendentes = itens.filter((a) => !abertas.has(a.id));
  const proxima = pendentes[0];
  const abertasNaFila = itens.filter((a) => abertas.has(a.id));

  const marcarAberta = (id: string) =>
    setAbertas((atual) => {
      const nova = new Set(atual).add(id);
      salvarAbertas(nova);
      return nova;
    });

  const alternarMarcada = (id: string, marcada: boolean) =>
    setMarcadas((atual) => {
      const nova = new Set(atual);
      if (marcada) nova.add(id);
      else nova.delete(id);
      return nova;
    });

  const abrir = async (app: (typeof itens)[number]) => {
    setNotice(null);
    try {
      if (app.jobId) {
        const r = await candidatarAVaga(app.jobId);
        if (!r.aberta) setNotice({ tone: "error", text: t("autoApply.noUrl") });
      } else {
        const destino = app.url ? enderecoDeCandidatura(app.url) : null;
        if (!destino) {
          setNotice({ tone: "error", text: t("autoApply.noUrl") });
          return;
        }
        window.open(destino, "_blank", "noopener");
      }
      marcarAberta(app.id);
      setNotice({ tone: "info", text: t("autoApply.opened", { title: app.title ?? "" }) });
    } catch (err) {
      setNotice({ tone: "error", text: errorMessage(err) });
    }
  };

  /** Tira candidaturas da fila (estado "encerrada", com o motivo no histórico), em blocos de 100. */
  const retirarLote = async (ids: string[]) => {
    if (ids.length === 0) return;
    setNotice(null);
    setBusy(true);
    let atualizadas = 0;
    const falhas = new Set<string>();
    let erro: string | null = null;
    try {
      for (let i = 0; i < ids.length; i += LOTE_MAX) {
        const bloco = ids.slice(i, i + LOTE_MAX);
        const { data } = await api.batchTransition({ ids: bloco, toState: "CLOSED", evidence: t("autoApply.removedReason") });
        atualizadas += data.updated;
        data.failed.forEach((falha) => falhas.add(falha.id));
      }
    } catch (err) {
      erro = errorMessage(err);
    }
    const nova = new Set(abertas);
    ids.filter((id) => !falhas.has(id)).forEach((id) => nova.delete(id));
    setAbertas(nova);
    salvarAbertas(nova);
    setMarcadas(new Set());
    setBusy(false);
    setNotice(
      erro
        ? { tone: "error", text: erro }
        : { tone: falhas.size > 0 ? "error" : "success", text: t("board.batchDone", { updated: atualizadas, failed: falhas.size }) },
    );
    fila.reload();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>{t("autoApply.title")}</h1>
        {proxima && (
          <Button variant="primary" onClick={() => void abrir(proxima)}>
            {t("autoApply.next", { count: pendentes.length })}
          </Button>
        )}
      </div>
      <p className="muted">{t("autoApply.intro")}</p>
      {notice && (
        <Notice tone={notice.tone} onClose={() => setNotice(null)}>
          {notice.text}
        </Notice>
      )}

      <Card title={t("autoApply.queueTitle")}>
        {fila.error ? <Notice tone="error">{errorMessage(fila.error)}</Notice> : null}
        {fila.loading && !fila.data ? <Loading /> : null}
        {fila.data && itens.length === 0 && (
          <p className="muted">
            {t("autoApply.empty")} <Link to="/vagas">{t("nav.jobs")}</Link> · <Link to="/revisao">{t("nav.review")}</Link>
          </p>
        )}
        {itens.length > 0 && (
          <div className="row-actions">
            <Button disabled={busy || abertasNaFila.length === 0} onClick={() => setMarcadas(new Set(abertasNaFila.map((a) => a.id)))}>
              {t("autoApply.selectOpened", { count: abertasNaFila.length })}
            </Button>
            <Button variant="primary" disabled={busy || marcadas.size === 0} onClick={() => void retirarLote([...marcadas])}>
              {t("autoApply.removeSelected", { count: marcadas.size })}
            </Button>
          </div>
        )}
        {itens.length > 0 && (
          <ul className="contact-list">
            {itens.map((app) => (
              <li key={app.id}>
                <div>
                  <input
                    type="checkbox"
                    checked={marcadas.has(app.id)}
                    disabled={busy}
                    aria-label={t("autoApply.selectItem", { title: app.title ?? "" })}
                    onChange={(event) => alternarMarcada(app.id, event.target.checked)}
                  />{" "}
                  <Link to={`/candidaturas/${app.id}`}>{app.title}</Link> · {app.company}{" "}
                  {app.matchScore !== null && <Badge tone="info">{app.matchScore}%</Badge>}
                  {abertas.has(app.id) && <Badge tone="good">{t("autoApply.openedBadge")}</Badge>}
                </div>
                <div className="row-actions">
                  <Button variant="primary" disabled={busy} onClick={() => void abrir(app)}>
                    {t("autoApply.apply")}
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    aria-label={t("autoApply.remove")}
                    title={t("autoApply.remove")}
                    onClick={() => void retirarLote([app.id])}
                  >
                    ×
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <EnvioAutomaticoSection />

      <InstalarExtensao />

      <Card title={t("autoApply.howTitle")}>
        <ol>
          <li>{t("autoApply.step1")}</li>
          <li>{t("autoApply.step2")}</li>
          <li>{t("autoApply.step3")}</li>
          <li>{t("autoApply.step4")}</li>
        </ol>
        <p className="small muted">{t("autoApply.limits")}</p>
      </Card>
    </div>
  );
}
