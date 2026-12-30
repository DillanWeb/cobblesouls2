# CobbleSouls — entrega parcial e validação

## Resultado

O projeto existente foi preservado. Foram adicionados o fluxo de código Minecraft iniciado no jogo, desvinculação pessoal com autenticação recente, capacidade máxima do servidor, campos de skin/último acesso e rotação de segredo com prazo explícito. Foram criados os arquivos Java e Gradle completos do mod Fabric **CobbleSouls Integration**, com README de instalação.

**Não é uma declaração de ausência de vulnerabilidades nem de integração em produção.** Não houve publicação do site nem instalação no Minecraft real nesta sessão.

## Segurança corrigida

A análise profunda apontou concessão automática de administrador baseada em e-mail de provedor sem comprovação suficiente. A concessão e a checagem de papel agora exigem identidade Google com e-mail verificado ou identidade de e-mail com confirmação concluída. A concessão no primeiro acesso passa por função restrita, após a verificação da conta. O acesso legítimo do proprietário foi exercitado no navegador após o endurecimento.

Foi adicionada proteção contra requisições entre sites para chamadas internas, mantendo as rotas Minecraft assinadas e as rotas de e-mail independentes. A verificação da segunda etapa também é consultada antes de operações privilegiadas.

Dependências vulneráveis foram atualizadas, incluindo Zod, source-map-js, browserslist, js-yaml, baseline-browser-mapping e semver. A adaptação de Zod preserva os valores privados padrão com validação dos campos internos.

## Testes executados

- Compilação Fabric/Minecraft 1.21.1 com Cobblemon 1.8.4: passou nas compilações anteriores.
- Testes Java de HTTPS, HMAC compartilhado com o portal, backoff e persistência/versão após reinício: passaram. O último teste de purga de rejeitados e seu ajuste ainda precisam ser executados novamente.
- Testes do portal: última execução registrada passou com 34 testes; foi acrescentado mais um teste de skin/último acesso que será conferido na checagem final.
- Verificações de elegibilidade administrativa executadas pelo banco: rejeição de provedor não verificado, Google não verificado, e-mail divergente e cadastro não confirmado; aceitação de identidades comprovadas e bloqueio de execução do helper por visitantes. Passaram sem criar gameplay fictício.
- Navegador: proprietário acessa o painel; código inexistente é recusado; visitante sem conta é redirecionado; telas de vinculação em computador e celular sem transbordamento horizontal.
- API Minecraft sem segredo: endpoints retornaram 503 sem criar vínculos ou importar dados.

## Pontos ainda abertos

1. **2FA por e-mail:** não foi ativado nem substituiu TOTP. Código de login por e-mail não é automaticamente um segundo fator com proteção equivalente. As tabelas preparadas na etapa inicial não estão ligadas ao login, e o envio customizado depende também da verificação do domínio. Não remover fatores existentes até comprovar uma solução segura.
2. **Domínio de e-mail:** `notify.cobblesouls.com` ainda aguardava verificação no último check. Não houve teste de recebimento real de código, recuperação ou troca de e-mail nesta sessão.
3. **Dependências:** o último scan ainda identificava `domutils` antigo exigido por `htmlparser2` nas bibliotecas de e-mail. Atualização recursiva não mudou essa versão porque a dependência declarada não permite a versão corrigida. Não foi mascarada com override; permanece pendente.
4. **Minecraft real:** instalar JAR e dependências, guardar segredo compartilhado, publicar o site e validar heartbeat, vínculo, coleção, consentimento e reconexão no servidor. Não houve teste real de Minecraft nem de desempenho com carga.
5. **Adaptadores:** disponibilidade de espécies depende dos datapacks/Cobbleverse reais; texturas de skins e autenticação offline ainda não estão conectadas. Capturas/evoluções históricas não são inventadas a partir da coleção atual.
6. **Operações sensíveis:** não foram exercitadas positivamente exclusão da conta real, desvinculação de um jogador real, mudança de e-mail, login Google interativo nem recuperação de senha por entrega externa.
7. **Últimos ajustes Java:** recompilar e executar os testes após a última purga de eventos/rejeitados ao revogar consentimento antes de instalar o mod.

## Arquivos principais

- `mods/cobblesouls-integration/`: estrutura Gradle, configuração Fabric, transporte persistente, assinatura, exportadores e comandos Java, testes e README.
- `src/lib/account/minecraft-link.functions.ts` e `src/components/account/IngameLinkSection.tsx`: confirmação no site e desvinculação.
- `src/routes/_authenticated/minecraft.link.tsx`: nova área sem remover o fluxo anterior.
- `src/routes/api/public/minecraft/link.ts` e `sync.ts`: aceitação do novo fluxo e assinatura com rotação.
- `src/lib/community/signature.ts`, `contracts.ts`, `server-status.ts`, testes e página `/server`.
- `src/lib/account/verified-account.ts`, `src/lib/community/admin.functions.ts`, `src/start.ts`: verificações de conta/admin e proteção de chamadas.
- Migrações 0008–0011: estrutura de segurança, vínculo iniciado no jogo, validação de identidade administrativa e testes de regressão.
- `docs/minecraft-integration.md`, README do mod e `roadmap.md`: instruções e pendências.

## Instalação e trabalho restante para Codex

Abra `mods/cobblesouls-integration`, instale Java 21 e Gradle 8.14.4, execute `gradle --no-daemon --max-workers=2 test build`. O JAR deve ser instalado apenas no servidor. A entrega de fontes exclui segredos, dependências baixadas e metadados Git. O README contém configuração, comandos e checklist.

Codex deve executar a compilação final, concluir adaptadores da instalação real, revisar desempenho, testar reconexão/privacidade no Minecraft e resolver a dependência de e-mail restante. A autenticação por e-mail exige decisão e validação separadas; não classificar a substituição como concluída.