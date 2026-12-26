# Runbook: operação e problemas comuns

| Situação | O que fazer |
|---|---|
| Subir tudo | `scripts/iniciar.sh` (PostgreSQL local, API e painel; só em 127.0.0.1) |
| Parar tudo | `scripts/iniciar.sh parar` |
| Banco | `scripts/postgres-local.sh iniciar \| parar \| status` (dados em `data/postgres`, porta 5433) |
| Logs | `data/logs/api.log`, `data/logs/web.log`, `data/logs/web-build.log`. Cada linha da API traz o `X-Request-Id` da resposta: procure por ele |
| Logs em JSON | `LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs` no `.env` |
| Saúde | `curl http://127.0.0.1:8080/actuator/health` deve responder `{"status":"UP"}` |
| "não respondeu em Ns" ao iniciar | Leia o log citado; confira Java 21 e Node 22.22.2+ e se a porta 8080 ou 5173 já está em uso (`ss -ltnp`) |
| PostgreSQL não sobe depois de mover a pasta | `scripts/postgres-local.sh parar` e `iniciar` de novo (o socket é recriado) |
| Coleta de uma fonte falhando | O painel mostra a mensagem e a próxima tentativa (recuo exponencial). Confira o identificador do board no ATS |
| MCP não conecta | `node scripts/conectar-mcp.mjs --cliente <cliente>` de novo com um token novo da tela Tokens |
| Conferir o sistema rodando | `scripts/testar-api.py`, `scripts/testar-avisos.py`, `scripts/testar-coleta.py` |
| Antes de commitar | `scripts/instalar-hooks.sh` uma vez; o CI repete lint, testes e análise de dependências |

## Alerta de site fora do ar ou com muitos erros

O workflow [no-ar.yml](../.github/workflows/no-ar.yml) roda no espelho público a cada 15 minutos (o GitHub pode atrasar) e confere o site, a API e o número de erros, com 3 tentativas. O sinal de erros (`/api/v1/publico/erros`) responde 503 quando houve 10 ou mais erros 500 na última hora; ele não mostra números nem mensagens, e a contagem zera quando a API reinicia. Como o agendamento do GitHub atrasa, um surto curto pode passar sem aviso. Quando falha, o GitHub manda e-mail a quem mantém o repositório; confira em *Settings → Notifications → Actions* se o aviso está ligado. Só vale depois que o arquivo chega à `main` do espelho. O GitHub desliga agendamentos de repositório público após 60 dias sem atividade: reative na aba *Actions*.

Recebeu o alerta: `sudo systemctl status jobdragon-api nginx` no servidor (se for de erros, procure `Erro inesperado` em `jobdragon logs`) e, se houver suspeita de ataque, siga [incidentes.md](incidentes.md).
