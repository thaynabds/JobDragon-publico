import { useState } from "react";
import { Card } from "../components/ui";
import { Link } from "react-router";

import { useI18n } from "../i18n/I18nContext";
import { tutorialDo } from "../tutorial/conteudo";
import { PROMPT_PRONTO } from "../tutorial/prompt";
import { rotulosDo } from "../tour/guia";
import { useGuia } from "../tour/GuiaContext";
import type { MessageKey } from "../i18n/messages";

/** Cartão do prompt de configuração: fica na Ajuda, sempre disponível, e é o alvo do passo do tutorial. */
function PromptConfiguracao() {
  const { locale } = useI18n();
  const tutorial = tutorialDo(locale);
  const [feito, setFeito] = useState(false);
  const copiar = () => void navigator.clipboard.writeText(PROMPT_PRONTO).then(() => setFeito(true));
  return (
    <div data-tour="prompt-configuracao">
      <Card title={tutorial.promptTitulo}>
        <p>{tutorial.promptIntro}</p>
        <p><button type="button" className="btn btn-primary" onClick={copiar}>{feito ? tutorial.copiado : tutorial.copiar}</button> <Link to="/tutorial">{tutorial.ligacao}</Link></p>
      </Card>
    </div>
  );
}

const TOPICS = ["fewJobs", "irrelevant", "countries", "closed", "submitted", "interviews", "tailored"] as const;

/** Central de ajuda: tudo é gratuito, então não há assinatura nem cobrança para resolver aqui. */
export function HelpPage() {
  const { t, locale } = useI18n();
  const { iniciar } = useGuia();
  return (
    <>
      <div className="page-header"><h1>{t("help.title")}</h1></div>
      {TOPICS.map((topic) => (
        <Card key={topic} title={t(`help.topic.${topic}` as MessageKey)}>
          <p>{t(`help.answer.${topic}` as MessageKey)}</p>
        </Card>
      ))}
      <PromptConfiguracao />
      <Card title={tutorialDo(locale).titulo}>
        <p><Link to="/tutorial">{tutorialDo(locale).ligacao}</Link></p>
      </Card>
      <Card title={rotulosDo(locale).menu}>
        <p><button type="button" className="btn btn-primary" onClick={iniciar} data-tour="refazer-guia">{rotulosDo(locale).menu}</button></p>
      </Card>
      <Card title={t("help.more")}>
        <p><a href="https://github.com/thaynabds/JobDragonQuest-publico/issues" target="_blank" rel="noopener noreferrer">{t("help.issues")}</a></p>
      </Card>
    </>
  );
}
