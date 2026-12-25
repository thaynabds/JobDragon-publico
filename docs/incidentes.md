# Roteiro de incidente com dados pessoais

O que fazer se dados pessoais de usuários forem acessados, vazados, alterados ou perdidos. Base: LGPD, art. 48, e Resolução CD/ANPD nº 15/2024. Este roteiro não substitui orientação jurídica; antes de comunicar, confira o texto vigente no [site da ANPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis).

**Prazo: 3 dias úteis**, contados de quando se sabe que o incidente afetou dados pessoais, para a ANPD e para as pessoas afetadas. Agentes de pequeno porte têm prazo em dobro (Res. 15/2024, arts. 6º §8 e 9º §6), mas só conte com ele depois de confirmar o enquadramento na Res. CD/ANPD nº 2/2022.

## 1. Primeira hora: conter

1. Anote data, hora, como soube e o que viu. Não apague logs, arquivos nem contas.
2. Se o ataque continua, tire a API do ar: `sudo systemctl stop jobdragon-api`.
3. Guarde as evidências antes de mudar qualquer coisa: `sudo journalctl -u jobdragon-api --since "-7 days" > incidente.log` (arquivo com acesso restrito, fora do Git) e uma cópia do banco com `sudo /usr/local/sbin/jobdragon-backup`. Confirme que a cópia foi criada, mesmo que o envio para fora falhe.
4. Troque o que pode ter sido exposto:
   - **Sessões:** `sudo -u postgres psql -d jobdragon -c "update refresh_token set revoked_at = now() where revoked_at is null"` (acessos já abertos duram até 15 min).
   - **Tokens pessoais (MCP e extensão):** `sudo -u postgres psql -d jobdragon -c "update personal_token set revoked_at = now() where revoked_at is null"`
   - **Senha do banco, chaves de pagamento, e-mail e R2:** gere outras no painel de cada serviço e atualize `/etc/jobdragon/api.env`.
   - **Acesso ao servidor:** remova chaves SSH desconhecidas e troque as suas.

> **Cuidado com as chaves de cifra.** Trocar `JOBDRAGON_JWT_SECRET` derruba os logins, mas se `JOBDRAGON_DOCUMENTOS_KEY` não estiver definida os documentos salvos usam uma chave derivada dele e **deixam de abrir**. Confira antes (`sudo grep -c '^JOBDRAGON_DOCUMENTOS_KEY=.' /etc/jobdragon/api.env` deve mostrar 1). Não troque `JOBDRAGON_DOCUMENTOS_KEY` nem `JOBDRAGON_TOTP_KEY` sem um plano para recifrar os dados.

## 2. Avaliar (no mesmo dia)

Precisa comunicar quando o incidente for confirmado, envolver dado pessoal e puder causar risco ou dano relevante. Pelo art. 5º, isso é afetar de forma significativa direitos das pessoas **e** envolver ao menos um destes:

- dado sensível;
- dado de criança, adolescente ou idoso;
- dado financeiro;
- dado de autenticação (senha, token, sessão);
- dado protegido por sigilo;
- dados em larga escala.

No Job Dragon, a conta tem autenticação, currículo e, se a pessoa salvou, documentos pessoais. Na dúvida, trate como comunicável.

Para saber o alcance: consulte o log de auditoria (`audit_log`), os logs da API e do Nginx, e o painel do Cloudflare.

## 3. Comunicar à ANPD

Pelo peticionamento eletrônico do SEI da ANPD (link na página oficial), tipo "Comunicados de Incidentes", feito pelo encarregado ou representante legal, com comprovação dessa condição. Informe:

- tipo e categoria dos dados;
- número de pessoas afetadas (crianças, adolescentes e idosos à parte) e o total tratado na atividade;
- medidas de segurança antes e depois;
- riscos e impactos;
- o que foi e será feito para reduzir o dano;
- data do incidente e data em que soube;
- descrição e causa;
- identificação do controlador (dizendo se é agente de pequeno porte), do operador se houver, e contato do encarregado;
- motivo da demora, se passou do prazo.

Peça sigilo, com justificativa, para o que for protegido. Se faltar informação, envie o que há e complete em até 20 dias úteis (em dobro para pequeno porte).

## 4. Comunicar às pessoas

Direta e individualmente (e-mail da conta), em linguagem simples. Se não der para identificar quem foi afetado, publique no site e nos canais de atendimento por pelo menos 3 meses. Depois, junte à ANPD a declaração de que avisou e por qual meio, em até 3 dias úteis após o fim do prazo.

Modelo (preencha só o que foi confirmado):

> **Assunto:** Aviso de segurança sobre sua conta no Job Dragon
>
> Em [data] soubemos que [o que aconteceu]. Os dados envolvidos foram: [categorias]. Os riscos possíveis são: [riscos].
> Já fizemos: [medidas]. Proteções que usamos: [medidas de segurança].
> Recomendamos: [trocar a senha, revogar tokens, desconfiar de mensagens que citem esses dados].
> Dúvidas: [contato do encarregado].
>
> Nunca pedimos senha por e-mail ou mensagem.

## 5. Registrar e corrigir

- Registre **todo** incidente, mesmo o não comunicado, e guarde por pelo menos 5 anos (art. 10): data em que soube, circunstâncias, dados, número de pessoas, avaliação de risco, correções, o que foi comunicado e, se não foi, o porquê. Guarde fora do repositório.
- Corrija a causa com um teste que a reproduz, em `hotfix/` (ver [SECURITY](../SECURITY.md)).
- Se precisar voltar o banco, siga a restauração em [servidor-producao.md](comercial/servidor-producao.md). Teste antes num banco separado.

## Deixar pronto antes

- [ ] Definir o encarregado e um e-mail público de contato.
- [ ] Ter acesso gov.br para o SEI da ANPD.
- [ ] Conferir se a empresa é agente de pequeno porte.
- [ ] Testar a restauração do backup todo mês e manter uma cópia fora do servidor.
