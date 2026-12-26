# Changelog

Todas as mudanças relevantes do JobDragon. O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e as versões seguem o [SemVer 2.0.0](https://semver.org/lang/pt-BR/). Os números entre parênteses são as issues do
repositório principal; a lista completa está em [docs/historico-issues-prs.md](docs/historico-issues-prs.md).

## [Não lançado]

## [1.8.0] - 2026-12-25

### Alterado
- Fontes em sites que proíbem leitura automática (LinkedIn, Indeed, Glassdoor, Instagram, Facebook, X, FGV Conhecimento) não são lidas: a tela mostra "Abrir e olhar" (#480).

### Corrigido
- Fontes: cadastrar em Hackathons um endereço salvo em Concursos (ou o contrário) traz a fonte para a tela, em vez de dizer que já existe sem mostrá-la (#477).

### Adicionado
- Teste de restauração do backup num comando, sem levar a chave privada ao servidor (#475).
- Concursos, hackathons e programas podem virar vaga ("Acompanhar como vaga"), com compatibilidade, assistente, candidatura, funil, notas, contatos e anexos (#478).
- Alerta quando a API dá muitos erros: a checagem externa avisa ao ver 10 ou mais erros 500 na última hora (#287).

## [1.7.2] - 2026-12-25

### Corrigido
- Backup: o envio ao R2 com chave restrita ao bucket não tenta mais criar o bucket (#471).
- Busca nas fontes: edições de anos passados são ignoradas e o mesmo endereço não gera aviso repetido (#471).

## [1.7.1] - 2026-12-25

### Adicionado
- Roteiro de incidente com dados pessoais, conforme a LGPD (#287).
- Alerta de site ou API fora do ar, por workflow agendado no espelho público (#287).

## [1.7.0] - 2026-12-25

### Adicionado
- Fontes de concursos, hackathons e bootcamps cadastradas pela pessoa, com frequência e pausa (#457).
- Busca automática nessas fontes, filtrada pela área do perfil, respeitando o robots.txt; cada item novo vira um aviso com título, fonte e link (#462).
- Servidor MCP: ferramentas das fontes de concursos e exclusão de fonte e de concurso da própria conta, marcadas como destrutivas (#457, #460, #462).
- Edição parcial de perfil (`PATCH /api/v1/profiles/{id}`) e ferramenta MCP `jobdragon_perfil_atualizar`: muda só os campos enviados, sem apagar competências, idiomas ou experiências (#451).
- Painel completo em 13 idiomas, logado e deslogado: menu, admin, equipe, pagamentos, chat, consentimento, textos legais, quadro, tutorial e apresentação. Traduções de máquina, sujeitas a revisão de falantes nativos (#434).
- Carreira: análise do currículo do perfil, com pontos fortes, pontos fracos e áreas sugeridas, a partir só dos dados da própria conta (#256).
- Concursos e programas: tipo (concurso, hackathon, bootcamp, trainee ou programa), árvore de áreas e profissões com seleção múltipla em qualquer nível, filtros por tipo e área, e valores do perfil para a página de inscrição. Campos sensíveis (CPF, RG, senha, código de inscrição, dados bancários, pagamento, aceite e CAPTCHA) nunca são preenchidos pelo sistema (#443).
- Servidor MCP: `jobdragon_areas_listar`, `jobdragon_concurso_criar`, `jobdragon_concurso_preencher`, `jobdragon_concurso_atualizar` e `jobdragon_concurso_verificar` (#443).

### Alterado
- Removidos do repositório um plugin e menções que não faziam parte do produto (#456).
- Projeto renomeado de JobDragonQuest para JobDragon (#441). Tokens pessoais novos começam com `jobdragon_`; os `jdq_` já emitidos continuam válidos até serem revogados. O cookie de lembrete passou a se chamar `jobdragon_remember`, então quem marcou "permanecer conectado" precisa entrar de novo uma vez.
- Migração V26 (só PostgreSQL) recria o gatilho que torna a auditoria só de inclusão, agora com o nome novo. A V18_1 não foi alterada (#441).

### Corrigido
- Cabeçalho da página inicial: rótulo e caixa do idioma alinhados com "Entrar" e o botão de teste (#434).
- Formulários em árabe e urdu: o botão "i" de ajuda não cobre mais o rótulo do campo (#434).
- Apresentação: prints dos 13 idiomas com a interface e os dados de exemplo na língua escolhida (#434).

### Segurança
- Tomcat 11.0.29 contra GHSA-hjgg-fgrg-v37h, vulnerabilidade crítica (#445).
- hono 4.13.26 contra GHSA-fchq-xxfc-3c5m (#446).

## [1.6.1] - 2026-12-17

### Corrigido
- Deploy: `scripts/servidor/publicar.sh` podia publicar um JAR de build antigo que ficou em `target/` (ex.: 1.5.3 antes da 1.6.0). Agora os JARs antigos são apagados antes do build, e o script para se o JAR novo não existir. Teste em `scripts/servidor/teste-selecao-jar.sh` (#416).

## [1.6.0] - 2026-12-17

### Adicionado
- Perfil: mínimo mensal por nível (júnior e pleno) define a pretensão de cada vaga. Sem faixa salarial, a vaga usa o mínimo do nível; com faixa, o valor fica dentro dela (#410).
- Candidatura automática: botão × para tirar cada vaga da fila, marcação das vagas já abertas (guardada neste navegador) e remoção em lote, em blocos de 100 (#389, #392).
- Central de pendências: encerrar candidatura sem atualização de etapa (#390).
- Vagas: botão × para tirar cada vaga da lista e remoção em lote das marcadas. Tirar da lista não apaga nada: candidaturas e histórico continuam ligados à vaga (#402).
- Vagas: a semelhança mínima escolhida fica guardada neste navegador e volta ao abrir a página (#402).

### Corrigido
- Extensão do navegador 1.2.1: a candidatura enviada à mão é registrada mesmo se o navegador encerrou a extensão enquanto a pessoa revisava a vaga. A lista de vagas à espera agora fica no armazenamento de sessão, não na memória.
- Versão 1.5.3 alinhada nos READMEs, no painel e na API (#391).
- Testes do espelho público não dependem mais da pasta comercial, que só existe no repositório principal (#393).

## [1.5.3] - 2026-12-04

### Adicionado
- Meus dados: cota de arquivos por conta (25 MB por padrão, configurável) com barra de uso em Configurações; "Baixar todos os meus dados" gera um ZIP com cada tabela da pessoa em JSON e os arquivos originais, com a senha e uma vez por dia, também com a conta suspensa; sem hash de senha, sessões, códigos de recuperação ou hash de tokens (#265).
- Apagar a conta agora dá 7 dias para desistir: a conta para na hora (sessões e tokens revogados), entrar de novo dentro do prazo cancela e avisa, e depois do prazo tudo é apagado de vez (#265).
- Auditoria encadeada por hash: cada registro guarda o hash do anterior e um verificador aponta o primeiro registro alterado ou apagado. No PostgreSQL, um gatilho recusa UPDATE, DELETE e TRUNCATE na auditoria (#265).
- Contas: papéis Usuário, Suporte, Admin e Acesso Total, e suspensão ou banimento com motivo que vale na hora. A conta suspensa fica em modo restrito (vê a própria conta, os avisos, pode apagar a conta e falar com a equipe) e os tokens pessoais param. A última conta de Acesso Total não pode ser apagada (#263).
- Painel web: a tela de entrada ganhou o endereço próprio `/entrar` (com `?modo=cadastro` para abrir direto no cadastro). A versão hospedada mostra uma página de apresentação para quem ainda não entrou; a versão pública continua abrindo direto na tela de entrada (#260).

### Alterado
- Licença: proibições explícitas (cópia, modificação, instalação, execução, hospedagem como serviço, uso comercial e treino de IA), sem exceção. Os READMEs passam a ser só leitura e apontam para a versão hospedada oficial; as instruções de instalação, o prompt para IA e o guia de deploy ficam só no repositório principal, em `docs/comercial/` (#261).
- Espelho público: o código comercial da versão hospedada (pastas listadas em `scripts/espelho-comercial.mjs`) fica só no repositório principal. O espelho recebe e audita a árvore sem ele, e o CI garante que o núcleo não depende desse código (#258).

## [1.5.2] - 2026-12-03

### Adicionado
- MCP: a IA lê e controla as telas da conta (#363).

### Corrigido
- MCP: a IA só desliga o envio automático; ligar continua com a pessoa (#366).
- Publicação do painel compila com o Node 22 (#364).
- README: contador de testes com os 7 testes novos do MCP (#363).

## [1.5.1] - 2026-12-03

### Adicionado
- Extensão: Firefox para Android e validador oficial da Mozilla no CI (#360).
- Conta: depois do cancelamento, a pessoa escolhe entre manter a conta, baixar os dados ou excluir tudo (#359).

### Corrigido
- Testes da ordem de exportar antes de excluir (#359).

## [1.5.0] - 2026-12-03

### Adicionado
- Extensão: pacotes para as lojas do Chrome e do Firefox (#360).

### Corrigido
- Extensão: o aviso de configuração fala do token, não da API local (#360).

## [1.4.4] - 2026-12-03

### Corrigido
- Login: renovação simultânea de duas abas não derruba mais a sessão (#357).
- Coleta: board grande do Greenhouse não derruba mais a fonte (#355).

## [1.4.3] - 2026-12-03

### Adicionado
- CI: contador automático de testes nos READMEs (#353).

## [1.4.2] - 2026-12-03

### Adicionado
- Privacidade: regra de inatividade de 90 dias, com avisos por e-mail (#348).
- Servidor: chave própria para cifrar os documentos pessoais (#349).

### Corrigido
- Privacidade: a regra de inatividade não depende mais do código comercial (#348).

### Documentação
- Textos da apresentação atualizados sobre extensão, dados e inatividade (#351).

## [1.4.1] - 2026-12-02

### Corrigido
- Testes de perfil: CPF sintético nos exemplos, para o espelho passar na auditoria (#345).

## [1.4.0] - 2026-12-02

### Adicionado
- Perfil: documentos pessoais cifrados (#345).

### Testes
- Botão Sair pelo nome no rodapé do menu, coberto pelo teste de ponta a ponta (#345).

## [1.3.1] - 2026-12-02

### Corrigido
- Tutorial guiado sem escurecer a tela: só um contorno no elemento destacado (#344).

## [1.3.0] - 2026-12-02

### Alterado
- Tutorial guiado destaca os elementos reais de cada tela (#344).

## [1.2.0] - 2026-12-02

### Adicionado
- Tutorial guiado com opção de pular, extensão para download e preenchimento ampliado (#344).

### Removido
- CSS de acessibilidade que não era usado (#343).

## [1.1.0] - 2026-12-02

Versão marcada sem mudanças de código em relação à 1.0.1.

## [1.0.1] - 2026-12-02

### Adicionado
- Idiomas completos: francês, mandarim simplificado, árabe, hindi, bengali, indonésio e urdu (com direção RTL) (#314 a #321).
- Seletor de idioma nas páginas públicas e nas Configurações, e termos, privacidade e e-mails em 10 idiomas (#322, #323).
- Checkout com chaves `pagar.*` em todos os idiomas (#322).
- Menu na ordem de uso, com símbolos e tutorial visual (#327).
- Prompt pronto para copiar no tutorial (#333).
- Itens menos importantes do perfil ficam numa parte recolhida (#340).
- Cota de armazenamento sem o teto de 200 MB (#335).

### Corrigido
- Cores seguem o tema do widget, e menu em coluna no celular (#342).
- Vulnerabilidades críticas em cross-spawn e minimatch (#325, #326, #331).
- Filtro comercial do espelho remove no índice temporário (#329).

### Alterado
- Widget de acessibilidade atualizado para 2.3.2 (#337).

## [1.0.0] - 2026-11-30

### Adicionado
- Candidatura em um clique e perfil mais simples (#307).
- Assistente `jobdragon-configurar` para os dados da vendedora e as chaves de pagamento; instalador único para servidor compartilhado (#299).
- Confirmação de e-mail e recuperação de senha por link, por SMTP de qualquer provedor (#286).
- Verificação em duas etapas, obrigatória para a equipe (#285).
- Mercado Pago no Brasil e Paddle no exterior; páginas de Termos e Privacidade (#274).
- Planos com aceite dos Termos no cadastro, teste de 5 dias e limites por plano no servidor (#275).
- Painel de ADM, Cortesia, central de mensagens e alertas (#263).
- Papéis novos e suspensão de conta com efeito imediato (#263).
- Privacidade: cota, baixar todos os dados, apagar conta com prazo de 7 dias e auditoria encadeada por hash (#265).
- Página de apresentação com prints e planos (#260).
- Nome e sobrenome separados no cadastro e nas Configurações (#303).
- Avisos de pagamento configuráveis, motivo do cancelamento e até quando usar (#297).

### Corrigido
- Migração nova do núcleo aceita depois das comerciais (#309).
- Avisos de pagamento cumprimentam pelo nome digitado inteiro (#303).
- Links escolhidos pela IA pedem confirmação; o site manda cabeçalhos contra frames (#273).
- DNS rebinding no leitor de links, OCR com limite real e rotas caras com teto por conta (#280).
- Limite de contas novas por IP e IP real atrás do proxy (#284).
- ZIP dos dados gerado em disco aos pedaços, cache de tradução pequeno e limitador de login com teto (#271).

### Alterado
- O produto passa a se chamar Job Dragon (#272).
- Produção só no servidor próprio em jobdragon.works; o Render sai (#304, #289, #282).
- Código comercial fica só no repositório principal; o espelho recebe a árvore sem ele (#258).
- Licença: código só para leitura, com proibições explícitas e sem exceção para avaliação (#261).

## [0.9.1] - 2026-11-14

### Adicionado
- Painel web: em Configurações, a seção Envio automático mostra o aprendizado (10 envios confirmados com um clique) e liga ou desliga o envio automático da extensão. Ligar exige o aviso aceito; desligar é sempre permitido. O servidor continua conferindo tudo (#246).

## [0.9.0] - 2026-11-12

### Adicionado
- Envio automático pela extensão, ligado pela pessoa só depois de 10 envios com um clique confirmados (a IA aprende a preencher). Antes de ligar, aviso obrigatório. O servidor confere a liga e o aprendizado, não só a tela (`/api/v1/assist/envio-automatico`) (#246).

## [0.8.4] - 2026-11-12

### Adicionado
- Envio com um clique a partir do JobDragon: a extensão preenche a candidatura, confere os campos e envia só depois da confirmação da pessoa. Para com CAPTCHA ou campo sensível vazio. O envio é registrado na candidatura com data, hora e o endereço para conferir (`POST /api/v1/assist/submitted`) (#242).

## [0.8.3] - 2026-11-12

### Corrigido
- Os testes da extensão usavam um número de telefone no formato brasileiro, que reprovava a auditoria de vazamento do espelho público; agora usam um número fictício (#238).

## [0.8.2] - 2026-11-11

### Adicionado
- Preenchimento da candidatura pela extensão a partir da vaga salva: a API devolve as respostas do perfil que mais combina com a vaga (`POST /api/v1/assist/prefill`), e a extensão preenche só campos de texto vazios. Nunca envia o formulário e nunca preenche CPF, deficiência, raça, gênero, orientação ou consentimentos (#234).

### Corrigido
- A extensão usava o primeiro perfil da conta e o nome do perfil como nome da pessoa; agora usa o perfil recomendado para a vaga e o nome social do contato (#234).

## [0.8.1] - 2026-11-10

### Corrigido
- O menu lateral rola em telas baixas: idioma e "Sair" voltam a ser alcançáveis (#214).
- As colunas do quadro de candidaturas quebram em linhas em vez de passar da borda da tela; coluna com muitos cartões rola por dentro (#214).
- O link "Pular para o conteúdo" fica escondido até receber foco do teclado (#214).

## [0.8.0] - 2026-11-10

### Adicionado
- A visão geral mostra "O que você pode fazer aqui", com atalho para cada função do painel: vagas, candidaturas, fontes, perfil e currículo, preparar candidatura, chat com a IA, mercado, triagem, concursos e revisão (#223).
- Atalho **JobDragon** no menu de aplicativos (Linux) ou em Aplicativos (macOS), criado por `scripts/instalar-atalho.sh`: liga o que estiver desligado e abre o painel no navegador, sem terminal (#222).
- Chat com a IA dentro do painel, em Assistentes: a pessoa escolhe Ollama no próprio computador (gratuito), Anthropic ou OpenAI com a chave dela, e a IA usa as mesmas ferramentas do servidor MCP. Toda alteração pede permissão antes; a chave vai direto do navegador ao provedor e o JobDragon não a recebe (#221).

## [0.7.3] - 2026-11-10

### Corrigido
- Com um tema do widget de acessibilidade ligado, cartões, tabelas, barra superior e campos voltam a usar a cor de superfície do tema, e o texto continua legível (#220).

### Adicionado
- Cartões da visão geral clicáveis, levando à tela certa, com explicação em português, inglês e espanhol (#221).
- Avisos com endereço para agir e texto completo; o painel conta avaliações comportamentais pendentes como testes (#221).

### Alterado
- O assistente de e-mail pelo MCP extrai empresa, cargo, link, plataforma, etapa, próxima ação e prazo de cada e-mail, lê o link da vaga para confirmar os dados e registra no JobDragon (#221).

### Corrigido
- Colunas do quadro de candidaturas dividem a largura da tela; a coluna Reprovada não fica mais cortada (#214).
- Com um tema do widget de acessibilidade ligado, cartões, tabelas, barra superior e campos voltam a usar a cor de superfície do tema, e o texto continua legível (#220).
- Dicas do i, alertas e avisos mantêm fundo sólido com um tema do widget de acessibilidade (#216).

## [0.7.2] - 2026-11-10

### Alterado
- Painel de avisos com a mesma transparência do menu lateral (#210).

### Corrigido
- Pergunta de experiência não mostra mais o prefixo "Mencionado na descrição" (#208).
- Os links "Esqueceu sua senha?" e "Não tem conta?" voltam a parecer links, também com tema do widget ligado (#210).

## [0.7.1] - 2026-11-09

### Corrigido
- A análise de perguntas da vaga ia sem o perfil e dava erro interno; parâmetro obrigatório ausente agora responde 400 (#205).

### Alterado
- Menu lateral 90% opaco com leve desfoque: o conteúdo atrás aparece sem atrapalhar a leitura (#202).

## [0.7.0] - 2026-11-09

### Adicionado
- Currículo com escolha por dado, prévia em tempo real e download em Word; vários links e campo aberto de diversidade (#190).
- Busca e filtros equivalentes em português, inglês e espanhol, com nível deduzido do título (#190).
- Assistentes de carreira executados pela IA ligada por MCP, sem custo (#192).
- Assistente que acompanha e-mails de candidatura pelo conector da própria IA, só leitura (#198).
- Acompanhamento de concursos, com leitura de páginas e PDFs oficiais (#192).
- Base de perguntas de triagem, central de ajuda, exportação CSV, exclusão de conta, filtro por idioma da vaga e preenchimento de formulário pela extensão (#192).
- Francês, italiano, chinês, japonês, hindi, árabe, bengali, russo e indonésio nas telas principais; o restante aparece em inglês (#192).

### Alterado
- O painel de acessibilidade próprio deu lugar ao AccessAbility Widget 2.3.0; as preferências ficam neste navegador (#196).

### Corrigido
- O painel de avisos não alarga mais a tela (#194).
- Método HTTP não aceito responde 405 em vez de 500 (#190).

## [0.6.2] - 2026-11-09

### Adicionado
- Laudo, diploma e histórico escolar como documentos do perfil. O laudo não tem o texto extraído e não abre por token de integração (#187).
- O login avisa quantas tentativas restam e só bloqueia depois de 5 erros (#186).

### Corrigido
- Responsividade de todas as telas, de 320 px a telas largas, com teste automático em 5 larguras (#184).
- Abrir várias páginas em seguida deslogava a pessoa (#184).
- O aviso de versão não pede mais para recarregar quando o painel já é o mais novo (#184).

## [0.6.1] - 2026-11-09

### Adicionado
- Extensão do navegador aceita servidor em HTTPS, com permissão pedida na hora (#180).

### Alterado
- Espelho público publicado por commit limpo, sem o histórico do principal (#180).

### Corrigido
- `render.yaml` sem e-mail e sem endereço do banco (#178).

## [0.6.0] - 2026-11-09

### Adicionado
- Conta: ver senha, permanecer conectado, alterar nome, e-mail e senha, e códigos de recuperação para quem esquecer a senha (#172).
- Perfil: níveis aceitos, fusos, idiomas, raio, telefones, nacionalidades, faixa salarial, nome social, diversidade, horários de contato, competências comportamentais, links extras e escolha do que aparece no currículo (#172).
- Currículo e carta no idioma da vaga, com tradução automática opcional e textos editáveis (#172).
- Tokens de acesso sem validade, frequência das fontes em horas ou dias, identificador do board com qualquer caractere (#172).
- Excluir um aviso ou todos, aviso de nova versão dentro do painel e menu recolhido que abre de qualquer página (#172).
- Leitura de currículo em itens separados e de arquivos ODT, ODS, Excel (.xlsx), CSV e Markdown, com os formatos informados na tela (#172, #174).
- Botão "i" com explicação nos campos e conversor de moedas de países de língua portuguesa, inglesa e espanhola (#174).

### Corrigido
- Word gerado por outros programas (prefixo diferente no XML) virava uma linha só, e PDF com colunas saía embaralhado (#172).
- A busca do LinkedIn salva como fonte perdia as palavras-chave, e os filtros de outros sites eram cortados (#172).

### Adicionado
- Aviso de commit grande (mais de 30 arquivos ou 800 linhas) no hook de pre-commit e nos PRs do CI, sem bloquear (#170).

## [0.5.1] - 2026-11-07

### Adicionado
- Teste ponta a ponta no navegador (Playwright): conta, perfil, candidatura, etapa com evidência e isolamento de outra
  conta, contra a API e um PostgreSQL limpos no CI (#166).
- `docs/adr/`: um arquivo por decisão de arquitetura (ADR-001 a ADR-010) (#166).

### Corrigido
- ADRs citavam react-i18next, fila com `SKIP LOCKED`, escopos de token e `traceId`, que não existem no código (#166).

## [0.5.0] - 2026-11-07

### Adicionado
- Ruff (Python) e Checkstyle (Java) no CI, hooks de pre-commit e commit-msg (`scripts/instalar-hooks.sh`) (#159).
- `X-Request-Id` em cada requisição e no log, com opção de log em JSON (#159).
- Teste ponta a ponta do fluxo coleta → análise → candidatura e medição do p95 (pior rota 103 ms, limite 300 ms) (#159).
- Página de Release criada pelo CI a partir do CHANGELOG (#159).
- `docs/runbook.md` e `docs/acessibilidade.md` (#159).

## [0.4.2] - 2026-11-07

### Alterado
- pdfbox 3.0.8 (leitura de PDF dos documentos do perfil) e SDK do MCP 1.32.2 (#150).
- Ações do CI atualizadas (checkout 7, setup-java 6, setup-node 7, setup-python 7) e fixadas por SHA (#150).
- Dependabot ignora versões major de bibliotecas, que exigem migração planejada (#151), e agrupa as menores (#150).

### Corrigido
- PRs do Dependabot deixavam vermelha a página de Actions do espelho público, onde não podem ser mergeados: o CI de
  pull_request passa a rodar só no repositório principal (#150).

## [0.4.1] - 2026-11-07

### Adicionado
- `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md` e `SECURITY.md` (#130).
- Templates de issue (bug, funcionalidade, documentação) e de PR com checklist de testes e segurança (#130).
- Dependabot semanal para Maven, npm (painel e MCP) e GitHub Actions (#130).
- `docs/README.md` com o índice dos documentos e a regra de sincronização documentação × código (#130).
- `docs/governanca.md` explicando o espelho público e `docs/historico-issues-prs.md` com o histórico exportado (#130).
- Coluna de issue na rastreabilidade de `docs/requisitos.md` (RF → issue → teste) (#130).
- Conjunto padrão de 23 labels nos dois repositórios (#130).

- CI publica os relatórios de teste e cobertura como artefato e o total de testes no resumo de cada execução (#131).
- Análise de dependências com OSV-Scanner no SBOM CycloneDX da API (com as transitivas), no painel e no MCP (#131).
- Checagem de Conventional Commits em cada PR (`scripts/verificar/commits.mjs`, com testes) (#131).
- ESLint no painel, dentro do `npm run verify`, com regras contra `eval` e injeção de HTML (#131).
- Formato de erro da API documentado em `docs/api.md` e coberto pelo `ErrorFormatTest` (#131).

### Corrigido
- Notificação do sistema podia mostrar empresa e cargo antes de carregar a preferência "esconder detalhes"; o teste
  que cobria isso era instável e agora reproduz a corrida de forma determinística (#131).
- minimatch 10.2.6 (GHSA-g3hv-75wg-m249, negação de serviço), trazida pelo ESLint, fixada em 11.0.1 (#131).
- Teste do editor de perfil falhava com a máquina carregada: a espera depois de salvar tinha só 1 s (#131).
- 401 da segurança saía sem corpo e 413 do limite de tamanho saía fora do formato Problem Details (#131).
- Verificador de Git Flow recusava commits com várias issues e branches com número de três dígitos (#131).
- RF22, RF23 e RF25 constavam como planejados embora entregues na v0.4.0 (#130).
- Roadmap com critérios e cenários desatualizados depois da v0.4.0 (#130).

## [0.4.0] - 2026-11-07

### Adicionado
- Perfil completo: 13 senioridades, competências em anos, meses e dias, idiomas por nome (#96).
- Filtros do perfil valem na coleta e na compatibilidade (#102).
- Ações em lote no quadro de candidaturas (#106) e contatos de recrutadores e gestores (#108).
- Vagas favoritas e busca por vagas parecidas (#110).
- Modo de automação por perfil com fila de revisão (#112).
- Vaga a partir do link e importação de candidaturas por CSV (#114).
- Análise de perguntas e revisão da candidatura antes de enviar (#115).
- Extensão gratuita do navegador para salvar a vaga da página aberta (#116).
- Currículo e carta ajustados à vaga e ferramentas de carreira (#118).
- Documentos do perfil e atualização do currículo por PDF, Word, link e foto (#124).
- Preferências de acessibilidade salvas na conta (#126).

### Corrigido
- Testes do agendador de coleta dependiam da ordem de execução e falhavam no CI (#98). Era a causa do CI vermelho na
  `main` do espelho até a v0.3.2, que saiu da `main` antiga sem essa correção.

## [0.3.2] - 2026-11-07

### Corrigido
- Conexão do MCP com o Claude Code (ordem do `-e` no registro) e token colado com marcadores de colagem (#119).

## [0.3.1] - 2026-11-07

### Adicionado
- Espelho público com histórico limpo e script que audita antes de publicar (#89).

### Corrigido
- PostgreSQL local sobe mesmo depois de mover a pasta do projeto (#87).

## [1.5.3] - 2026-12-04

### Alterado
- Merge pull request #373 from thaynabds/develop: ferramenta para ligar e desligar fontes (#371)
- Merge pull request #372 from thaynabds/feature/issue-371-mcp-ligar-fontes
- feat(mcp): ferramenta para ligar e desligar fontes vigiadas (#371)
- feat(apresentacao): prints do painel no idioma de cada visitante; MCP com triagem (#370)
- feat(apresentacao): prints do painel no idioma de cada visitante; MCP com triagem (#370)
- Merge pull request #369 from thaynabds/fix/conectar-mcp-remoto
- fix(mcp): conectar-mcp com API HTTPS liga o endereço remoto e aceita --servidor (#368)

## [1.5.2] - 2026-12-03

### Alterado
- Merge pull request #367 from thaynabds/fix/mcp-envio-automatico
- Merge pull request #365 from thaynabds/fix/publicar-node22
- fix(mcp): a IA só desliga o envio automático, ligar fica com a pessoa (#366)
- docs(readme): contador de testes com os 7 testes novos do MCP (#363)
- fix(servidor): publicação compila o painel com o Node 22 (#364)
- feat(mcp): a IA lê e controla as telas da conta (#363)

## [1.5.1] - 2026-12-03

### Alterado
- Merge pull request #362 from thaynabds/feature/extensao-android
- test(conta): ordem exportar antes de excluir sem erro de tipo (#359)
- feat(extensao): Firefox para Android e validador oficial da Mozilla no CI (#360)
- feat(conta): depois do cancelamento, manter a conta, baixar os dados ou excluir tudo (#359)

## [1.5.0] - 2026-12-03

### Alterado
- Merge pull request #361 from thaynabds/feature/extensao-lojas
- fix(extensao): aviso de configuração fala do token, não da API local (#360)
- feat(extensao): pacotes para as lojas do Chrome e do Firefox (#360)

## [1.4.4] - 2026-12-03

### Alterado
- Merge pull request #358 from thaynabds/fix/renovacao-simultanea
- Merge pull request #356 from thaynabds/fix/coleta-board-grande
- fix(login): renovação simultânea de duas abas não derruba a sessão (#357)
- fix(coleta): board grande do Greenhouse não derruba mais a fonte (#355)

## [1.4.3] - 2026-12-03

### Alterado
- Merge pull request #354 from thaynabds/feature/contador-testes
- ci(testes): contador automático de testes nos READMEs (#353)

## [1.4.2] - 2026-12-03

### Alterado
- Merge pull request #350 from thaynabds/feature/chave-documentos
- Merge pull request #352 from thaynabds/fix/inatividade-sem-comercial
- fix(privacidade): regra de inatividade sem depender do código comercial (#348)
- docs(apresentacao): textos atualizados sobre extensão, dados e inatividade (#351)
- feat(servidor): chave própria para cifrar os documentos pessoais (#349)
- feat(privacidade): regra de inatividade de 90 dias com avisos por e-mail (#348)

## [1.4.1] - 2026-12-02

### Alterado
- Merge pull request #347 from thaynabds/feature/espelho-documentos
- test(perfil): CPF sintético nos exemplos para o espelho passar na auditoria (#345)

## [1.4.0] - 2026-12-02

### Alterado
- Merge pull request #346 from thaynabds/feature/documentos-pessoais
- test(e2e): botão Sair pelo nome no rodapé do menu (#345)
- feat(perfil): documentos pessoais cifrados no perfil (#345)

## [1.3.1] - 2026-12-02

### Alterado
- fix(painel): tutorial sem escurecer a tela; só um contorno no elemento destacado (#344)

## [1.3.0] - 2026-12-02

### Alterado
- feat(painel): tutorial guiado destaca os elementos reais de cada tela (#344)

## [1.2.0] - 2026-12-02

### Alterado
- feat(painel): tutorial guiado com opção de pular, extensão para download e preenchimento ampliado (#344)
- chore(painel): remove CSS de acessibilidade que não é usado (#343)

## [1.1.0] - 2026-12-02

Marco de versão, sem commits próprios em relação à tag anterior.

## [1.0.1] - 2026-12-02

### Alterado
- fix(painel): cores seguem o tema do widget e menu em coluna no celular (#342)
- Merge develop em main: itens menos importantes no perfil (#340)
- Merge pull request #341 from thaynabds/feature/itens-secundarios-perfil
- feat(perfil): itens menos importantes numa parte recolhida (#340)
- Merge develop em main: widget 2.3.2, tutorial e cota sem teto
- Merge pull request #334 from thaynabds/feature/prompt-jobdragon
- Merge pull request #338 from thaynabds/feature/widget-232
- Merge pull request #336 from thaynabds/feature/cota-sem-limite
- Merge remote-tracking branch 'origin/develop' into feature/prompt-jobdragon
- chore(widget): atualiza o AccessAbilityWidget para 2.3.2 (#337)
- feat(cota): remove o teto de 200 MB da cota de armazenamento (#335)
- Merge pull request #332 from thaynabds/feature/icones-menu-comercial
- feat(web): prompt pronto para copiar no tutorial (#333)
- fix(web): força minimatch 11.0.10 contra as vulnerabilidades do OSV (#331)
- Merge pull request #330 from thaynabds/fix/espelho-filtro-comercial
- feat(web): ícones nos itens do menu comercial e em Sair (#331)
- fix(espelho): filtro comercial remove no índice temporário com -f (#329)
- Merge pull request #328 from thaynabds/feature/menu-tutorial-327
- Merge pull request #324 from thaynabds/feature/termos-emails-idiomas
- feat(web): menu na ordem de uso com símbolos e tutorial visual (#327)
- Merge pull request #324 from thaynabds/feature/termos-emails-idiomas
- fix(web): atualiza cross-spawn com vulnerabilidade crítica (#326)
- fix(mcp): atualiza cross-spawn com vulnerabilidade crítica (#325)
- feat(i18n): termos, privacidade e e-mails nos 10 idiomas (#323)
- Merge #315 (feature/idiomas-mais) into develop: idiomas completos (#315)
- feat(i18n): seletor de idioma nas páginas públicas e em configurações (#322)
- feat(i18n): chaves pagar.* do checkout em todos os idiomas (#322)
- feat(i18n): urdu completo com direção RTL (#321)
- feat(i18n): indonésio completo (#320)
- feat(i18n): bengali completo (#319)
- feat(i18n): árabe completo (#318)
- feat(i18n): hindi completo (#317)
- feat(i18n): mandarim simplificado completo (#316)
- feat(i18n): francês completo (#314)

## [1.0.0] - 2026-11-30

### Alterado
- Release 1.0.0: Job Dragon no ar em jobdragon.works
- chore(release): versão 1.0.0 e espelho com o e-mail da dona
- Merge #310 (fix/flyway-fora-de-ordem) into develop
- fix(flyway): aceita migração nova do núcleo depois das comerciais (#309)
- Merge #308 (feature/candidatura-simples) into develop
- feat(candidatura): candidatura em um clique e perfil mais simples (#307)
- fix(comercial): avisos de pagamento cumprimentam pelo nome digitado inteiro (#303)
- Merge #306 (feature/nome-sobrenome) into develop
- Merge #298 (feature/lembretes-pagamento) into develop
- Merge #305 (chore/remover-render) into develop
- Merge #300 (feature/servidor-instalador) into develop
- feat(servidor): assistente jobdragon-configurar para dados da vendedora e chaves de pagamento (#299)
- fix(servidor): criar-acesso-total lê só as variáveis do banco do api.env, sem executar o arquivo (#299)
- feat(identity): nome e sobrenome separados no cadastro e nas Configurações (#303)
- chore: remover o Render; produção só no servidor próprio em jobdragon.works (#304)
- Merge develop into feature/servidor-instalador (#299)
- Merge develop into feature/lembretes-pagamento (#297)
- Merge #302 (fix/e2e-aceite-termos) into develop
- test(e2e): marcar o aceite dos Termos no cadastro quando a caixa existir (#301)
- feat(servidor): instalador único para servidor compartilhado, mapa em /srv e comando jobdragon (#299)
- feat(comercial): avisos de pagamento configuráveis, motivo do cancelamento e até quando usar (#297)
- Merge #293 (feature/issue-286-email) into develop
- Merge #292 (feature/issue-275-paywall) into develop
- Merge #291 (feature/issue-289-producao) into develop
- Merge #290 (feature/issue-285-2fa) into develop
- Merge #288 (feature/issue-284-cadastro-ip) into develop
- Merge #283 (feature/issue-282-dominio) into develop
- Merge #281 (feature/issue-280-seguranca) into develop
- Merge #279 (feature/issue-274-pagamentos) into develop
- Merge #278 (feature/issue-273-ia-link) into develop
- Merge #277 (feature/issue-272-nome) into develop
- Merge #276 (feature/issue-271-memoria) into develop
- test(email): conferência de pagamento com e-mail confirmado vai para a pasta comercial (#286)
- feat(email): confirmar e-mail e recuperar senha por link, por SMTP de qualquer provedor (#286)
- feat(planos): aceite dos Termos no cadastro, teste de 5 dias e limites por plano no servidor (#275)
- chore(deploy): produção em servidor próprio atrás do Cloudflare, backup cifrado e SEO (#289)
- feat(seguranca): verificação em duas etapas, obrigatória para a equipe (#285)
- fix(seguranca): limite de contas novas por IP e IP real atrás do proxy do Render (#284)
- chore(deploy): domínio jobdragon.works no render.yaml e guia de DNS (#282)
- fix(seguranca): DNS rebinding no leitor de links, OCR com limite real e rotas caras com teto por conta (#280)
- feat(pagamentos): Mercado Pago no Brasil, Paddle no exterior e páginas de Termos e Privacidade (#274)
- fix(seguranca): link escolhido pela IA pede confirmação e site manda cabeçalhos contra frames (#273)
- chore(nome): o produto passa a se chamar Job Dragon (#272)
- fix(memoria): ZIP dos dados em disco aos pedaços, cache de tradução pequeno e limitador de login com teto (#271)
- Merge pull request #266 from thaynabds/feature/issue-265-meus-dados
- feat(privacidade): cota, baixar todos os dados, apagar conta com prazo e auditoria encadeada (#265)
- Merge pull request #264 from thaynabds/feature/issue-263-painel-adm
- Merge pull request #262 from thaynabds/feature/issue-260-apresentacao
- Merge pull request #259 from thaynabds/feature/issue-258-espelho-sem-comercial
- feat(adm): painel de ADM, Cortesia, central de mensagens e alertas (#263)
- feat(contas): papéis novos e suspensão de conta com efeito imediato (#263)
- docs(licenca): código só para leitura, sem exceção para avaliação (#261)
- feat(web): página de apresentação com prints e planos (#260)
- docs(licenca): proibições explícitas e exceção só para avaliação (#261)
- chore(espelho): código comercial fica só no repositório principal (#258)
- Merge pull request #255 from thaynabds/chore/sincroniza-develop-v0.9.1
- chore: sincroniza develop com main após a v0.9.1 (#246)

## [0.9.1] - 2026-11-14

### Alterado
- Merge pull request #254 from thaynabds/release/0.9.1
- chore(release): versão 0.9.1
- Merge pull request #250 from thaynabds/feature/envio-automatico-toggle-web
- feat(web): liga e desliga o envio automático nas configurações (#246)
- Merge pull request #249 from thaynabds/chore/sincroniza-develop-v0.9.0
- chore(sincroniza): develop com main após v0.9.0 (#248)

## [0.9.0] - 2026-11-12

### Alterado
- Merge pull request #248 from thaynabds/release/0.9.0
- chore(release): versão 0.9.0
- Merge pull request #247 from thaynabds/feature/issue-246-automatico
- test(assist): candidaturas de teste com empresa e cargo distintos (#246)
- feat(assist): envio automático pela extensão, liberado após 10 envios com um clique (#246)
- Merge pull request #245 from thaynabds/chore/sincroniza-develop-v0.8.4
- chore: sincroniza develop com main após a v0.8.4 (#242)

## [0.8.4] - 2026-11-12

### Alterado
- Merge pull request #244 from thaynabds/release/0.8.4
- chore(release): versão 0.8.4 (#242)
- Merge pull request #243 from thaynabds/feature/envio-um-clique
- feat(extensao): envio com um clique confirmado pela pessoa (#242)
- Merge pull request #241 from thaynabds/chore/sincroniza-develop-v0.8.3
- chore: sincroniza develop com main após a v0.8.3 (#238)

## [0.8.3] - 2026-11-12

### Alterado
- Merge pull request #240 from thaynabds/release/0.8.3
- chore(release): versão 0.8.3 (#238)
- chore: sincroniza release/0.8.3 com main (#238)
- Merge pull request #239 from thaynabds/fix/issue-238-telefone-ficticio
- test(extensao): usar telefone fictício nos testes (#238)
- Merge pull request #237 from thaynabds/chore/sincroniza-develop-v0.8.2
- chore: sincroniza develop com main após a v0.8.2 (#234)

## [0.8.2] - 2026-11-11

### Alterado
- Merge pull request #236 from thaynabds/release/0.8.2
- chore(release): versão 0.8.2 (#234)
- Merge pull request #235 from thaynabds/feature/issue-234-envio-assistido
- docs: preenchimento pela extensão e rota de dados da candidatura (#234)
- feat(extensao): preencher campos de texto da vaga salva sem enviar (#234)
- feat(api): dados para preencher a candidatura da vaga salva (#234)
- Merge pull request #233 from thaynabds/feature/issue-151-ts7-vite8-vitest5
- chore(deps): migrar para TypeScript 7, Vite 8, Vitest 5 e jsdom 30 (#151)
- Merge pull request #232 from thaynabds/chore/main-para-develop-0.8.1

## [0.8.1] - 2026-11-10

### Alterado
- Merge pull request #231 from thaynabds/release/0.8.1
- chore(release): versão 0.8.1
- Merge pull request #230 from thaynabds/fix/issue-214-responsivo
- fix(web): menu rola em telas baixas e quadro sem colunas fora da tela (#214)
- Merge pull request #229 from thaynabds/chore/main-para-develop-0.8.0

## [0.8.0] - 2026-11-10

### Alterado
- Merge pull request #228 from thaynabds/release/0.8.0
- chore(release): versão 0.8.0 (#221)
- Merge pull request #227 from thaynabds/feature/issue-223-acoes
- Merge remote-tracking branch 'origin/develop' into feature/issue-223-acoes
- Merge pull request #225 from thaynabds/feature/issue-222-atalho
- Merge remote-tracking branch 'origin/develop' into feature/issue-222-atalho
- Merge pull request #226 from thaynabds/fix/issue-216-e2e-renovacao
- Merge remote-tracking branch 'origin/develop' into feature/issue-223-acoes
- Merge pull request #224 from thaynabds/feature/issue-221-chat-ia
- Merge remote-tracking branch 'origin/develop' into feature/issue-221-chat-ia
- feat(web): visão geral mostra o que dá para fazer no painel (#223)
- test(e2e): espera a renovação de sessão antes de navegar de novo (#216)
- feat(scripts): atalho para abrir o JobDragon sem terminal (#222)
- feat(web): chat com a IA escolhida pela pessoa dentro do painel (#221)
- feat(mcp): regras do assistente exportadas para o chat do painel (#221)

## [0.7.3] - 2026-11-10

### Alterado
- Merge pull request #220 from thaynabds/release/0.7.3
- chore(release): versão 0.7.3, intervalos do lockfile corrigidos (#220)
- Merge branch 'main' na release 0.7.3 (versão 0.7.2 já publicada)
- chore(release): versão 0.7.3
- Merge pull request #219 from thaynabds/fix/issue-216-reaplicado
- test(e2e): cadastro antes do menu e dos avisos, que exigem sessão (#216)
- test(e2e): menu conferido logo após o cadastro, antes da renovação de sessão (#216)
- fix(web): superfícies usam a cor do tema do widget, com texto legível (#220)
- test(e2e): dicas e avisos com tema testados depois do login (#216)
- test(e2e): espera o botão de avisos antes de abrir (#216)
- fix(web): dicas e alertas com fundo legível sob tema do widget (#216)
- Merge pull request #218 from thaynabds/fix/issue-221-aviso-com-acao
- test(e2e): nome exato do link Candidaturas do menu (#221)
- feat(mcp): assistente de e-mail extrai todos os dados de candidatura (#221)
- feat(web): cartões da visão geral clicáveis, com explicação em pt, en e es (#221)
- feat(notifications): aviso com endereço para agir e texto completo; painel conta avaliações pendentes (#221)
- Merge pull request #215 from thaynabds/fix/issue-211-quadro-colunas
- test(e2e): quadro de candidaturas testado depois do login (#214)
- test(e2e): abre o quadro pelo menu, como o usuário (#214)
- test(e2e): espera o quadro pelo seletor, sem depender do idioma (#214)
- test(e2e): quadro de candidaturas com cartões e título estável (#214)
- fix(web): colunas do quadro de candidaturas dividem a largura (#214)

## [0.7.2] - 2026-11-10

### Alterado
- Merge pull request #212 from thaynabds/release/0.7.2
- chore(release): versão 0.7.2
- Merge pull request #211 from thaynabds/fix/issue-210-links-login
- feat(web): painel de avisos com a transparência do menu lateral (#210)
- docs: changelog com as correções na seção não lançada (#210)
- fix(web): links da tela de entrada sem aparência de botão (#210)
- Merge pull request #209 from thaynabds/fix/issue-208-pergunta-com-prefixo
- Merge pull request #207 from thaynabds/chore/main-para-develop-0.7.1
- fix(assist): pergunta de experiência sem o prefixo do requisito (#208)

## [0.7.1] - 2026-11-09

### Alterado
- Merge pull request #204 from thaynabds/release/0.7.1
- Merge remote-tracking branch 'origin/develop' into release/0.7.1
- Merge pull request #206 from thaynabds/fix/issue-205-assistente-sem-perfil
- fix(web): assistente da vaga usa o perfil que chega depois (#205)
- chore(release): versão 0.7.1
- Merge pull request #203 from thaynabds/feature/issue-202-menu-translucido
- feat(web): menu lateral levemente translúcido (#202)
- Merge pull request #201 from thaynabds/chore/main-para-develop-0.7.0

## [0.7.0] - 2026-11-09

### Alterado
- Merge pull request #200 from thaynabds/release/0.7.0
- chore(release): versão 0.7.0
- Merge pull request #199 from thaynabds/feature/issue-198-email-por-mcp
- Merge pull request #197 from thaynabds/feature/issue-196-widget-acessibilidade
- fix(web): permite o CSS do widget de acessibilidade na CSP (#196)
- feat(mcp): roteiro para acompanhar e-mails pela IA da pessoa (#198)
- feat(web): usa o AccessAbility Widget 2.3.0 no painel (#196)
- Merge pull request #195 from thaynabds/fix/issue-194-painel-avisos
- Merge pull request #193 from thaynabds/feature/issue-192-paridade-assistentes-concursos
- fix(web): painel de avisos não alarga mais a tela (#194)
- test(web): idioma sem suporte no teste de detecção (#192)
- chore(release): versão 0.7.0 com READMEs e changelog (#192)
- feat(extensao): preencher formulário da página sem enviar (#192)
- feat(web): assistentes por MCP, triagem, concursos, ajuda e novos idiomas (#192)
- feat(contests): acompanhamento de concursos, triagem e exclusão de conta (#192)
- Merge pull request #191 from thaynabds/feature/issue-190-curriculo-word-multilingue
- docs: requisitos do acompanhamento de concursos (#190)
- feat(web): prévia do currículo em tempo real, download em Word e diversidade aberta (#190)
- feat(profiles): escolha por dado no currículo, vários links e busca em três idiomas (#190)
- Merge pull request #189 from thaynabds/chore/main-para-develop-0.6.2

## [0.3.0] - 2026-11-07

### Adicionado
- Avisos configuráveis com pop-up, notificação do sistema, som e sino (#55, #56).
- Tokens de acesso pessoal para integrações (#57).
- Servidor MCP (#58) e instalação em um comando com conexão do MCP (#59).
- README com prompt pronto para IA (#54) e nova logo (#61).
- Painel em português, inglês e espanhol com idiomas automatizados (#63).
- Central de acessibilidade (#64).

### Alterado
- O projeto passa a se chamar JobDragon (#83).

## [0.2.1] - 2026-11-06

### Corrigido
- Regra de crédito do AGENTS.md disparava a própria checagem (#50).

## [0.2.0] - 2026-11-06

### Adicionado
- Fontes vigiadas em lote para vários perfis (#9), coleta de ATS públicos com agendador (#10) e lembretes de fontes
  assistidas (#11).
- Painel web completo em português e inglês (#12 a #17).
- Documentação de engenharia: charter, requisitos, casos de uso, histórias e diagramas (#1 a #5), estrutura `src/` (#6),
  README (#7) e CI (#8).
- unlazy e OpenCode no projeto (#18) e testes de fumaça e de coleta real (#19).

### Corrigido
- Coleta manual concorrente com o agendador (#31), casos de borda da compatibilidade (#32), parada dos serviços (#36)
  e acabamento do painel (#38).

## [0.1.0] - 2026-11-05

### Adicionado
- Núcleo da API: contas, perfis, vagas, compatibilidade, candidaturas de qualquer origem, Kanban, pendências e auditoria,
  rodando no PostgreSQL local.

[Não lançado]: https://github.com/thaynabds/JobDragon-publico/compare/v1.8.0...develop
[1.8.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.7.2...v1.8.0
[1.7.2]: https://github.com/thaynabds/JobDragon-publico/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/thaynabds/JobDragon-publico/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.6.1...v1.7.0
[1.6.1]: https://github.com/thaynabds/JobDragon-publico/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.5.3...v1.6.0
[0.6.2]: https://github.com/thaynabds/JobDragon-publico/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.4.2...v0.5.0
[0.4.2]: https://github.com/thaynabds/JobDragon-publico/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.3.2...v0.4.0
[0.3.2]: https://github.com/thaynabds/JobDragon-publico/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.3.0...v0.3.1
[1.5.3]: https://github.com/thaynabds/JobDragon-publico/compare/v1.5.2...v1.5.3
[1.5.2]: https://github.com/thaynabds/JobDragon-publico/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/thaynabds/JobDragon-publico/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.4.4...v1.5.0
[1.4.4]: https://github.com/thaynabds/JobDragon-publico/compare/v1.4.3...v1.4.4
[1.4.3]: https://github.com/thaynabds/JobDragon-publico/compare/v1.4.2...v1.4.3
[1.4.2]: https://github.com/thaynabds/JobDragon-publico/compare/v1.4.1...v1.4.2
[1.4.1]: https://github.com/thaynabds/JobDragon-publico/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/thaynabds/JobDragon-publico/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/thaynabds/JobDragon-publico/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/thaynabds/JobDragon-publico/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.9.1...v1.0.0
[0.9.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.8.4...v0.9.0
[0.8.4]: https://github.com/thaynabds/JobDragon-publico/compare/v0.8.3...v0.8.4
[0.8.3]: https://github.com/thaynabds/JobDragon-publico/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/thaynabds/JobDragon-publico/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.7.3...v0.8.0
[0.7.3]: https://github.com/thaynabds/JobDragon-publico/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/thaynabds/JobDragon-publico/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.6.2...v0.7.0
[0.3.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/thaynabds/JobDragon-publico/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/thaynabds/JobDragon-publico/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/thaynabds/JobDragon-publico/releases/tag/v0.1.0
