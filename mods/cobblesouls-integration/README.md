# CobbleSouls Integration 0.1.0

Mod **exclusivamente do servidor**, compilado para Minecraft **1.21.1**, Fabric e Cobblemon **1.8.4**. Java **21** obrigatório. Não distribuir no modpack dos jogadores.

## Compilar

Instale Java 21 e Gradle **8.14.4**. Na pasta deste projeto:

```sh
gradle --no-daemon --max-workers=2 test build
```

Resultado: `build/libs/cobblesouls-integration-0.1.0.jar`. O projeto usa Fabric Loom 1.10.5, Fabric Loader 0.16.14, Fabric API 0.116.4+1.21.1 e a dependência oficial Cobblemon 1.8.4F do Maven Modrinth. O servidor precisa também das dependências normais do Cobblemon, incluindo Fabric Language Kotlin; este mod não as incorpora no JAR.

## Instalar

1. Faça backup do servidor, incluindo mundo e configurações. Pare o servidor.
2. Instale o JAR somente em `mods/` do servidor. Mantenha `online-mode=true`.
3. Na primeira inicialização será criado `config/cobblesouls-integration.json` desativado.
4. Gere o segredo compartilhado no formulário seguro de segredos do projeto (opção Gerar), salve como `MINECRAFT_SYNC_SECRET` no site e copie o mesmo valor para a variável de ambiente **`COBBLESOULS_SYNC_SECRET` do serviço Minecraft**. Não cole o segredo em chat, Git, scripts públicos ou no modpack.
5. Edite o arquivo sem incluir o segredo:

```json
{
  "endpoint": "https://cobblesouls2.lovable.app",
  "secretEnvironment": "COBBLESOULS_SYNC_SECRET",
  "enabled": true
}
```

6. Publique as alterações do portal antes da ativação. Reinicie o servidor. Use HTTPS e mantenha o relógio sincronizado.
7. Confira `/server` e o painel administrativo; não aceite uma tela vazia como prova de comunicação.

## Comandos

- `/cobblesouls link`: solicita um código no jogo; inserir em **Vincular Minecraft → Código recebido no Minecraft**. Válido por dez minutos, uso único.
- `/cobblesouls link CS-…`: preserva o fluxo anterior de código gerado pelo site e confirmado no jogo.
- `/cobblesouls privacy profile true|false`: autoriza/revoga o perfil público e a transmissão de presença.
- `/cobblesouls privacy stats true|false`: autoriza o tempo de jogo real medido pela estatística Minecraft.
- `/cobblesouls privacy collection true|false`: autoriza o envio e a publicação da equipe/PC. Não transmite IVs, EVs, apelidos privados, senhas, IPs nem credenciais.

Perfil, estatísticas e coleção são privados por padrão. Ao revogar, uma atualização remove a coleção sincronizada e elimina snapshots antigos pendentes daquele jogador. As preferências são armazenadas localmente; confirme persistência após reiniciar no teste de implantação.

## Comunicação e recuperação

- HMAC-SHA256: assina `timestamp + "." + corpo JSON UTF-8`, conforme `docs/minecraft-integration.md` do portal.
- HTTP tem conexão de 5 segundos, resposta de 10 segundos e **não segue redirecionamentos**.
- Requisições, disco e reenvio executam em uma única thread auxiliar. Leituras do jogo ficam na thread do servidor.
- Eventos são persistidos com arquivos atômicos e permissões restritas quando suportadas; versões crescem mesmo após reiniciar.
- Reenvio preserva UUID e corpo, renovando timestamp/assinatura. `429`, falhas de rede e `5xx` usam backoff. `401` mantém o evento para correção da chave.
- Outros erros vão para `outbox/rejected/` para revisão; não são descartados silenciosamente.
- Limites: 256 tarefas pendentes e 64 MiB de eventos/rejeitados. Ao atingir limites, novas observações são recusadas com aviso. Heartbeats posteriores recuperam estado atual; **não há garantia de reter histórico ilimitado**.
- Segredo alterado no ambiente exige reiniciar o mod. O portal pode aceitar a chave anterior somente até `MINECRAFT_SYNC_SECRET_PREVIOUS_UNTIL` (ISO UTC); remova as variáveis anteriores após rotação.

## Limitações explícitas — não chamar de produção validada

- O JAR foi compilado; **ainda não foi instalado nem testado no servidor CobbleSouls real**.
- Offline-mode é bloqueado, não simulado: requer adaptador do mod de login efetivamente instalado para provar autenticação local.
- O catálogo exporta espécies carregadas, tipos, habilidades, formas e evoluções. Disponibilidade permanece `unconfigured`: registro carregado não comprova spawn, captura ou obtenção. Um adaptador dos datapacks/Cobbleverse instalados deve resolver essas regras antes de marcar espécies `available`.
- Formas são nomes reais associados à espécie; não há sprites gerados nem URLs inventadas. Requisitos de evolução são dados brutos, ainda sem tradução amigável.
- Não há exportador de textura de skin; o portal mantém Crafthead e aceita `skin_url` de um futuro adaptador verificado. A ausência de imagem não é substituída por dados falsos.
- `joined_at` significa primeira observação deste mod, não data histórica do servidor. `last_seen_at` é a observação atual. Tempo de jogo vem de `Stats.PLAY_TIME`.
- Coleção é snapshot real de equipe + PC autorizado; **não é contagem histórica de capturas**. Não inventa métricas de captura/evolução/conquistas.
- Sem conexão ao site, não há como criar códigos novos no jogo; o comando informa falha e permite tentar novamente. Códigos de vinculação não são reenviados automaticamente após perda da resposta, para não divulgar um código em outra sessão.

## Checklist para o proprietário/Codex

- [ ] Backup, instalar JAR e dependências, segredo privado e publicação do site.
- [ ] Heartbeat com jogadores `0` e com jogadores conectados, capacidade real e sinal expirado.
- [ ] Vinculação real pelos dois fluxos; reutilização/expiração/conta duplicada rejeitadas.
- [ ] Desvinculação exige sessão recente no site, sem apagar gameplay.
- [ ] Perfil privado não enviado; consentimento e revogação persistem após reinício.
- [ ] Catálogo aparece com origem correta; resolver disponibilidade com datapacks reais.
- [ ] Equipe/PC autorizados sincronizados, sem campos privados adicionais.
- [ ] Desconectar rede e reiniciar; eventos permanecem e retornam sem duplicação.
- [ ] Rejeitar assinatura inválida, corpo modificado, timestamp antigo e chave aposentada.
- [ ] Avaliar desempenho com o número real de jogadores/PCs; exportação do jogo ocorre na thread do servidor.
- [ ] Adaptador offline, texturas, disponibilidade e métricas históricas: desenvolver após conhecer a instalação real.

O 2FA por e-mail pertence ao portal e **não foi ativado por este mod**; preservar TOTP até existir substituição segura e entrega de e-mail verificada.