import { useState, type FormEvent } from "react";

import { api } from "../api/endpoints";
import type { ContestKind } from "../api/types";
import { useI18n } from "../i18n/I18nContext";
import type { MessageKey } from "../i18n/messages";
import { useAsync } from "../utils/useAsync";
import { Badge, Button, Card, Field, Loading, Notice } from "./ui";

/** Frequências de verificação, em horas (a API aceita de 6 a 168). */
const FREQUENCIES = [6, 12, 24, 48, 168];

/** Fontes que a pessoa cadastra para acompanhar oportunidades: adiciona, troca a frequência, pausa e exclui. */
export function ContestSourcesPanel({ kinds }: { kinds: ContestKind[] }) {
  const { t, errorMessage } = useI18n();
  const sources = useAsync(() => api.contestSources().then((r) => r.data), []);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<ContestKind>(kinds[0] ?? "CONCURSO");
  const [frequency, setFrequency] = useState(24);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const run = async (action: () => Promise<unknown>) => {
    setMessage(null);
    try {
      await action();
      sources.reload();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
  };
  const add = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await api.createContestSource({ name, kind, url, frequencyHours: frequency });
      setName("");
      setUrl("");
    });
  };
  if (sources.loading && !sources.data) return <Loading />;
  const visible = (sources.data ?? []).filter((s) => kinds.includes(s.kind));
  return (
    <Card title={t("contestSources.title")}>
      <Notice tone="info">{t("contestSources.howItSearches")}</Notice>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <form onSubmit={add} className="form-grid">
        <Field label={t("contestSources.name")}>
          <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t("contestSources.url")}>
          <input required type="url" maxLength={2048} placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />
        </Field>
        <Field label={t("contestSources.kind")}>
          <select value={kind} onChange={(e) => setKind(e.target.value as ContestKind)}>
            {kinds.map((k) => <option key={k} value={k}>{t(`contests.kind.${k}` as MessageKey)}</option>)}
          </select>
        </Field>
        <Field label={t("contestSources.frequency")}>
          <select value={frequency} onChange={(e) => setFrequency(Number(e.target.value))}>
            {FREQUENCIES.map((h) => <option key={h} value={h}>{h} h</option>)}
          </select>
        </Field>
        <div className="row-actions field-wide">
          <Button type="submit" variant="primary">{t("contestSources.add")}</Button>
        </div>
      </form>
      {visible.length === 0 && <p className="muted">{t("contestSources.empty")}</p>}
      <ul>
        {visible.map((s) => {
          const options = FREQUENCIES.includes(s.frequencyHours) ? FREQUENCIES : [...FREQUENCIES, s.frequencyHours].sort((a, b) => a - b);
          return (
            <li key={s.id}>
              <strong>{s.name}</strong> <Badge tone="info">{t(`contests.kind.${s.kind}` as MessageKey)}</Badge>{" "}
              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a>
              <div className="form-row">
                {s.manualOnly ? (
                  <>
                    <span className="small muted">{t("contestSources.manualOnly")}</span>
                    <a className="btn btn-primary" href={s.url} target="_blank" rel="noopener noreferrer">{t("contestSources.openAndLook")}</a>
                  </>
                ) : (
                  <>
                    <select aria-label={`${t("contestSources.frequency")}: ${s.name}`} value={s.frequencyHours} onChange={(e) => void run(() => api.updateContestSource(s.id, { frequencyHours: Number(e.target.value) }))}>
                      {options.map((h) => <option key={h} value={h}>{h} h</option>)}
                    </select>
                    <label>
                      <input type="checkbox" checked={s.enabled} onChange={(e) => void run(() => api.updateContestSource(s.id, { enabled: e.target.checked }))} />{" "}
                      {t("contestSources.enabled")}
                    </label>
                    <span className="small muted">
                      {t("contestSources.lastChecked")}: {s.lastCheckedAt ? new Date(s.lastCheckedAt).toLocaleString() : t("contestSources.never")}
                    </span>
                  </>
                )}
                <Button variant="ghost" onClick={() => { if (window.confirm(t("common.confirmDelete"))) void run(() => api.deleteContestSource(s.id)); }}>{t("common.delete")}</Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
