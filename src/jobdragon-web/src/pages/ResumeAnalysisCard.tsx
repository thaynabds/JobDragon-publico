import { Link } from "react-router";

import { api } from "../api/endpoints";
import type { AnalysisPoint } from "../api/types";
import { Badge, Card, Loading, Notice } from "../components/ui";
import { useI18n } from "../i18n/I18nContext";
import type { MessageKey } from "../i18n/messages";
import { useAsync } from "../utils/useAsync";

/** Códigos que a API devolve (ResumeAnalyzer). Código desconhecido não aparece, para nunca mostrar a chave crua. */
export const STRENGTHS = ["TOP_SKILLS", "IN_DEMAND", "EXPERIENCE", "RESULTS", "PROJECTS", "CERTIFICATIONS", "EDUCATION", "LANGUAGES", "SUMMARY", "LINKS"] as const;
export const WEAKNESSES = [
  "FEW_SKILLS",
  "MISSING_DEMAND",
  "NO_EXPERIENCE",
  "EMPTY_DESCRIPTIONS",
  "NO_RESULTS",
  "NO_PROJECTS",
  "NO_EDUCATION",
  "NO_LANGUAGES",
  "NO_SUMMARY",
  "SHORT_SUMMARY",
  "NO_HEADLINE",
  "NO_LINKS",
  "NO_DESIRED_TITLES",
] as const;
export const AREAS = ["BACKEND", "FRONTEND", "FULLSTACK", "MOBILE", "DATA", "DEVOPS", "QA", "SECURITY", "SUPPORT", "UX", "PRODUCT", "ADMIN", "SALES", "MARKETING", "HR"] as const;

const known = (list: readonly string[], code: string) => list.includes(code);

/**
 * Análise do currículo (#256), para quem não sabe a que vagas se candidatar: pontos fortes, pontos fracos com o que
 * fazer, áreas onde o perfil rende mais, cargos para procurar e as vagas coletadas que mais combinam. Tudo sai do
 * próprio perfil e das vagas da conta, sem IA e sem custo.
 */
export function ResumeAnalysisCard({ profileId }: { profileId: string }) {
  const { t, errorMessage } = useI18n();
  const analysis = useAsync(() => api.resumeAnalysis(profileId).then((r) => r.data), [profileId]);
  const a = analysis.data;
  const point = (kind: "strength" | "weakness", p: AnalysisPoint) => t(`analysis.${kind}.${p.code}` as MessageKey, p.params);

  return (
    <Card title={t("analysis.title")} actions={<Link to={`/perfis/${encodeURIComponent(profileId)}`}>{t("analysis.editProfile")}</Link>}>
      {analysis.error ? <Notice tone="error">{errorMessage(analysis.error)}</Notice> : null}
      {analysis.loading && !a ? <Loading /> : null}
      {a && (
        <>
          <p>
            <strong>{t("analysis.score", { score: a.score })}</strong>
          </p>
          <div className="analysis-columns">
            <section aria-labelledby="analysis-strengths">
              <h3 id="analysis-strengths">{t("analysis.strengths")}</h3>
              {a.strengths.length === 0 ? (
                <p className="muted small">{t("analysis.noStrengths")}</p>
              ) : (
                <ul className="analysis-list good">
                  {a.strengths.filter((p) => known(STRENGTHS, p.code)).map((p) => (
                    <li key={p.code}>{point("strength", p)}</li>
                  ))}
                </ul>
              )}
            </section>
            <section aria-labelledby="analysis-weaknesses">
              <h3 id="analysis-weaknesses">{t("analysis.weaknesses")}</h3>
              {a.weaknesses.length === 0 ? (
                <p className="muted small">{t("analysis.noWeaknesses")}</p>
              ) : (
                <ul className="analysis-list warn">
                  {a.weaknesses.filter((p) => known(WEAKNESSES, p.code)).map((p) => (
                    <li key={p.code}>{point("weakness", p)}</li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <h3>{t("analysis.areas")}</h3>
          {a.areas.length === 0 && <p className="muted small">{t("analysis.noAreas")}</p>}
          <ul className="contact-list">
            {a.areas.filter((area) => known(AREAS, area.area)).map((area) => (
              <li key={area.area}>
                <div>
                  <strong>{t(`analysis.area.${area.area}` as MessageKey)}</strong> · {t("analysis.fit", { percent: area.percent })}{" "}
                  {area.experience && <Badge tone="good">{t("analysis.experienceBadge")}</Badge>}
                  <progress className="analysis-meter" max={100} value={Math.max(0, Math.min(100, area.percent))} aria-label={t(`analysis.area.${area.area}` as MessageKey)} />
                  <p className="small">{t("analysis.matched", { skills: area.matched.join(", ") })}</p>
                  {area.missing.length > 0 && <p className="small muted">{t("analysis.missing", { skills: area.missing.join(", ") })}</p>}
                  <p className="small">{t(`analysis.titles.${area.area}` as MessageKey)}</p>
                </div>
              </li>
            ))}
          </ul>

          <h3>{t("analysis.jobs")}</h3>
          {a.jobsSeen < 5 && (
            <p className="muted small">
              {t("analysis.fewJobs", { jobs: a.jobsSeen })} <Link to="/fontes">{t("analysis.goSources")}</Link>
            </p>
          )}
          {a.jobsSeen >= 5 && a.jobs.length === 0 && <p className="muted small">{t("analysis.noJobs")}</p>}
          <ul className="contact-list">
            {a.jobs.map((job) => (
              <li key={job.jobId}>
                <span>
                  <Link to={`/vagas/${encodeURIComponent(job.jobId)}`}>{job.title ?? t("common.none")}</Link>
                  {job.company ? ` · ${job.company}` : ""} · <Badge tone={job.score >= 70 ? "good" : "info"}>{t("analysis.jobScore", { score: job.score })}</Badge>
                </span>
              </li>
            ))}
          </ul>
          <p className="muted small">{t("analysis.disclaimer")}</p>
        </>
      )}
    </Card>
  );
}
