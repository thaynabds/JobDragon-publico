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

Ferramentas (57): `jobdragon_vaga_ocultar`, `jobdragon_perfil_criar`, `jobdragon_perfil_enviar_documento`, `jobdragon_fontes_concursos_listar`, `jobdragon_fontes_concursos_cadastrar`, `jobdragon_fontes_concursos_atualizar`, `jobdragon_resumo`, `jobdragon_pendencias`, `jobdragon_avisos`, `jobdragon_marcar_aviso_lido`, `jobdragon_listar_perfis`, `jobdragon_listar_vagas`, `jobdragon_ver_vaga`, `jobdragon_vagas_parecidas`, `jobdragon_favoritar_vaga`, `jobdragon_ler_vaga_do_link`, `jobdragon_respostas_para_vaga`, `jobdragon_revisar_candidatura`, `jobdragon_assistente`, `jobdragon_listar_concursos`, `jobdragon_areas_listar`, `jobdragon_concurso_criar`, `jobdragon_concurso_preencher`, `jobdragon_concurso_atualizar`, `jobdragon_concurso_verificar`, `jobdragon_perfil_atualizar`, `jobdragon_curriculo`, `jobdragon_carta`, `jobdragon_preparar_entrevista`, `jobdragon_mercado`, `jobdragon_ler_documento`, `jobdragon_ler_link_documento`, `jobdragon_adicionar_item_perfil`, `jobdragon_compatibilidade`, `jobdragon_cadastrar_vaga`, `jobdragon_listar_candidaturas`, `jobdragon_ver_candidatura`, `jobdragon_registrar_candidatura`, `jobdragon_atualizar_etapa`, `jobdragon_adicionar_nota`, `jobdragon_registrar_contato`, `jobdragon_listar_fontes`, `jobdragon_coletar_fonte`, `jobdragon_cadastrar_fontes`, `jobdragon_ligar_fontes`, `jobdragon_conta_ver`, `jobdragon_notificacoes_listar`, `jobdragon_notificacao_marcar_lida`, `jobdragon_notificacoes_marcar_todas_lidas`, `jobdragon_fila_lote`, `jobdragon_revisao`, `jobdragon_envio_automatico_estado`, `jobdragon_envio_automatico_desligar`, `jobdragon_acessibilidade_ver`, `jobdragon_plano_ver`, `jobdragon_carreira_competencias` e `jobdragon_triagem_ver`.

Para revisar a fila de candidatura automática em lote, use `jobdragon_fila_lote`: ele lê a fila PREPARED, agrupa as candidaturas repetidas para a mesma vaga e separa júnior, pleno e estágio. Ele só lê: não envia nada e não muda etapa.

## Segurança

- Nenhuma ferramenta apaga dados, mexe em tokens ou na conta. Um token não consegue criar outros tokens.
- Argumentos validados (ids UUID, URLs http/https, enums fechados, tamanhos máximos) antes de chamar a API; caminhos montados por segmentos codificados.
- Mudança de etapa sempre como fonte `AGENT`: com confiança abaixo do mínimo, vira sugestão que você confirma no painel.
- Respostas marcadas como dados não confiáveis (vagas e e-mails vêm de fora) e limitadas a 60 mil caracteres. O token nunca aparece em resposta nem em erro.
- Revogar o token no painel corta o acesso na hora.

Testes: `npm run verify`. Teste contra a API real: `node scripts/verificar/mcp-real.mjs` na raiz.
