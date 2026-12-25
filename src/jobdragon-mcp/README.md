# Job Dragon MCP

Servidor MCP (stdio) para uma IA usar o Job Dragon que roda no seu computador. O cliente de IA inicia este programa e conversa com ele sem abrir porta de rede.

## Configuração

1. Suba o Job Dragon (`scripts/iniciar.sh`) e crie um token em **Configurações → Integrações e tokens de acesso** no painel.
2. Compile uma vez: `npm ci && npm run build` nesta pasta.
3. Registre no cliente de IA. O jeito mais fácil é `node scripts/conectar-mcp.mjs` na raiz do projeto, que lê o token sem mostrá-lo. À mão:

```json
{
  "mcpServers": {
    "jobdragon": {
      "command": "node",
      "args": ["/caminho/para/JobDragon/src/jobdragon-mcp/dist/index.js"],
      "env": { "JOBDRAGON_TOKEN_FILE": "/home/voce/.config/jobdragon/mcp-token", "JOBDRAGON_API_URL": "http://127.0.0.1:8080" }
    }
  }
}
```

| Variável | Padrão | Regra |
|---|---|---|
| `JOBDRAGON_TOKEN_FILE` | — | Recomendada. Arquivo com o token (permissão 600): a configuração do cliente guarda só o caminho |
| `JOBDRAGON_TOKEN` | — | Alternativa: o token `jobdragon_…` direto na variável |
| `JOBDRAGON_API_URL` | `http://127.0.0.1:8080` | Só a própria máquina por HTTP. Servidor remoto exige HTTPS e `JOBDRAGON_ALLOW_REMOTE=1` |

## Ferramentas

Ferramentas (59). Todas começam com `jobdragon_`, omitido nesta lista: `vaga_ocultar`, `perfil_criar`, `perfil_enviar_documento`, `fontes_concursos_listar`, `fontes_concursos_cadastrar`, `fontes_concursos_atualizar`, `fonte_excluir`, `concurso_excluir`, `resumo`, `pendencias`, `avisos`, `marcar_aviso_lido`, `listar_perfis`, `listar_vagas`, `ver_vaga`, `vagas_parecidas`, `favoritar_vaga`, `ler_vaga_do_link`, `respostas_para_vaga`, `revisar_candidatura`, `assistente`, `listar_concursos`, `areas_listar`, `concurso_criar`, `concurso_preencher`, `concurso_atualizar`, `concurso_verificar`, `perfil_atualizar`, `curriculo`, `carta`, `preparar_entrevista`, `mercado`, `ler_documento`, `ler_link_documento`, `adicionar_item_perfil`, `compatibilidade`, `cadastrar_vaga`, `listar_candidaturas`, `ver_candidatura`, `registrar_candidatura`, `atualizar_etapa`, `adicionar_nota`, `registrar_contato`, `listar_fontes`, `coletar_fonte`, `cadastrar_fontes`, `ligar_fontes`, `conta_ver`, `notificacoes_listar`, `notificacao_marcar_lida`, `notificacoes_marcar_todas_lidas`, `fila_lote`, `revisao`, `envio_automatico_estado`, `envio_automatico_desligar`, `acessibilidade_ver`, `plano_ver`, `carreira_competencias` e `triagem_ver`.

Para revisar a fila de candidatura automática em lote, use `jobdragon_fila_lote`: ele lê a fila PREPARED, agrupa as candidaturas repetidas para a mesma vaga e separa júnior, pleno e estágio. Ele só lê: não envia nada e não muda etapa.

## Segurança

- Só duas ferramentas apagam dados (`jobdragon_fonte_excluir` e `jobdragon_concurso_excluir`, apenas os da própria conta); elas são marcadas como destrutivas para o cliente de IA pedir confirmação, e o assistente do painel sempre pergunta antes. Confirme que o seu cliente está configurado para perguntar. Nenhuma mexe em tokens ou na conta. Um token não consegue criar outros tokens.
- Argumentos validados (ids UUID, URLs http/https, enums fechados, tamanhos máximos) antes de chamar a API; caminhos montados por segmentos codificados.
- Mudança de etapa sempre como fonte `AGENT`: com confiança abaixo do mínimo, vira sugestão que você confirma no painel.
- Respostas marcadas como dados não confiáveis (vagas e e-mails vêm de fora) e limitadas a 60 mil caracteres. O token nunca aparece em resposta nem em erro.
- Revogar o token no painel corta o acesso na hora.

Testes: `npm run verify`. Teste contra a API real: `node scripts/verificar/mcp-real.mjs` na raiz.
