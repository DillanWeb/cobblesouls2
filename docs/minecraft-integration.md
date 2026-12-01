# Integração CobbleSouls — contrato v1

## Estado atual
O portal recebe e persiste dados reais; não existe conexão Minecraft ativa nem mod Fabric compilado. O catálogo e os perfis permanecem vazios até receberem exportações verificadas. As cinco conquistas iniciais correspondem aos objetivos pedidos (1 captura, 10/50 espécies distintas, 100 registros e primeira evolução) e permanecem inativas até a equipe confirmar o suporte às métricas.

Referência consultada: API pública Modrinth `https://api.modrinth.com/v2/project/cobbleverse` identifica COBBLEVERSE como **modpack**, Fabric, Minecraft 1.21.1; não fornece uma API de gameplay nem prova a versão instalada no CobbleSouls. A referência aponta `https://www.lumyverse.com/cobbleverse`. Não foi inventada uma API Pokémon do Cobbleverse, nem usada uma Pokédex genérica para presumir disponibilidade.

## O que enviar sem o arquivo de 1 GB
- `modrinth.index.json` ou manifesto equivalente do pacote, `fabric.mod.json` dos mods relevantes e nomes/versões dos arquivos em `mods/`.
- Minecraft, Fabric Loader, Fabric API, Cobblemon e edição/versão Cobbleverse.
- Relação dos datapacks carregados e overrides de espécies, spawn, evoluções e formas.
- Exportação do registro efetivamente carregado após a inicialização, com espécies e conteúdos desabilitados.

## Adaptador Fabric necessário
Um **mod exclusivamente server-side**, compilado para as versões exatas acima. Não há promessa de um JAR universal. O adaptador precisa inspecionar as APIs e os eventos dessa versão do Cobblemon antes de implementar os hooks; os nomes concretos dos eventos não são presumidos aqui.

Responsabilidades:
1. Ao carregar o servidor, exportar o registro final de espécies, formas, habilidades, evoluções e configurações de spawn já resolvidas após datapacks/mods. As descrições devem ter origem verificada. Não inferir disponibilidade pela presença em uma Pokédex externa.
2. Identificar jogadores pelo UUID oficial fornecido pela instalação (inclusive quando o servidor não usa autenticação Mojang); nunca recalcular UUID por nickname no site.
3. Ler apenas métricas que a versão consiga fornecer confiavelmente. Capturas, espécies únicas, entradas registradas e evoluções são contadores diferentes. Biomas/dimensões e formas alternativas exigem persistência do conjunto observado; não inferir eventos históricos ausentes.
4. Oferecer consentimento no Minecraft para perfil, estatísticas, coleção, histórico e conquistas, com padrão privado. A coleção possui também consentimento por Pokémon. O site não oferece edição anônima desses consentimentos.
5. Enviar snapshots após ações observáveis e reenvio da fila em disco após reinício. Para presença, enviar heartbeat a cada 60 segundos apenas para jogadores conectados; desligamento/login/logout também gera snapshot. O site deixa de afirmar online/offline após 120 segundos sem dados.
6. Armazenar a fila e a sequência monotônica por UUID e por catálogo em disco; não reiniciar a sequência em reboot. Preferir epoch milissegundos monotônicos persistidos. Reenviar o mesmo `event_id` com corpo idêntico, mas timestamp/assinatura novos.
7. Recompensas no banco são descrições, não comandos executáveis. Entrega de itens ou moeda requer outro caminho server-side e registro de entrega idempotente no Minecraft; **não está implementada**.

## Endpoint HTTPS
Publicação necessária antes de usar externamente:
`POST https://cobblesouls2.lovable.app/api/public/minecraft/sync`

Cabeçalhos:
- `Content-Type: application/json`
- `X-Minecraft-Timestamp`: epoch em segundos, 10 dígitos.
- `X-Minecraft-Signature`: `sha256=` seguido de HMAC-SHA256 hexadecimal de `timestamp + "." + corpo JSON exato`.

Guardar o mesmo segredo no arquivo privado de configuração do adaptador e em **Project Settings → Secrets → MINECRAFT_SYNC_SECRET**. Não colocar em Git, modpack público, código ou navegador. Sem segredo o endpoint retorna 503 e não grava dados. A configuração do segredo permanece pendente até existir um adaptador instalado; nenhum token fictício foi criado.

A assinatura é verificada antes de consultar o cliente privilegiado. Timestamp aceita cinco minutos de tolerância; máquinas devem sincronizar relógio. Limite de corpo 4 MB, sem CORS de escrita; respostas não expõem gameplay ou credenciais. Segredos e corpos não são registrados nos logs.

## Contrato executável
`src/lib/community/contracts.ts` contém os esquemas Zod completos, usados pelo endpoint. Não copiar dados de exemplo para o banco.

### Catálogo
Campos obrigatórios: `kind: "catalog"`, `event_id` UUID, `version` inteiro positivo, `installation: { minecraft, fabric, cobblemon, cobbleverse, mods: string[], datapacks: string[] }`, `pokemon: [...]` (1–3000 entradas, catálogo completo).

Cada entrada: identificador namespaced `id`, nome, tipo primário e `source_mod`. Campos opcionais/defaults: número, imagem HTTPS, tipo secundário, geração, raridade, indicadores lendário/mítico/regional/formas e `availability` (`available`, `unavailable`, `conditional`, `unconfigured`). Valor ausente de disponibilidade = não configurado. `details` aceita descrição, categoria, altura em metros, peso em kg, habilidades com flag oculta, evoluções com direção/espécie/método, formas, localizações e condições especiais.

Toda importação é atômica. Espécies do catálogo anterior ausentes no snapshot completo permanecem preservadas, mas indisponíveis. Não envie snapshots parciais como catálogos completos. URLs de imagens devem ser HTTPS e de hospedagem controlada/licenciada; sprites podem ser enviados ao armazenamento de mídia do projeto antes da importação. O adaptador não deve apontar imagens para localhost.

### Jogador
Campos obrigatórios: `kind: "player"`, `event_id` UUID, `version` inteiro positivo, `player: { id: UUID, nickname }`. Opcional: `joined_at` ISO 8601, `online`, `favorite_pokemon_id`, `privacy: { profile, stats, collection, history, achievements }`.

`metrics` aceita apenas: captures, unique_species, dex_entries, evolutions, biomes, dimensions, play_seconds, rare_captures, legendary_captures, alternate_forms, community_events. Inteiros não negativos e acumulativos; omitir valores desconhecidos em vez de enviar 0. O site preserva o maior valor por métrica.

`collection` opcional é snapshot **completo** de até 10000 Pokémon: UUID da instância, pokemon_id existente no catálogo, nível opcional 1–100, forma, data ISO, favorito e shared (padrão false). Omitir collection preserva a anterior; array vazio limpa a coleção. Instâncias de outro jogador não podem ser sobrescritas.

`activities` de até 500 registros: UUID estável, kind (`joined`, `capture`, `evolution`, `achievement`, `discovery`, `event`), title, occurred_at ISO e shared. IDs repetidos do mesmo jogador não criam duplicatas; reenviar shared=false revoga publicação. Não aceitar liga, classificação ou rank como sistemas do site.

## Persistência e recuperação
Uma função PostgreSQL aplica snapshot e recibo na mesma transação, com bloqueio de sincronização. Um recibo UUID com mesmo hash retorna duplicate, com hash diferente gera conflito; versão menor/igual retorna stale e não regride os dados. Erro de referência (espécie ausente) desfaz a transação inteira. Importar catálogo primeiro e só então jogadores. Recebimentos aplicados/antigos aparecem no painel; tentativas recusadas ficam nos logs do servidor com código e UUID de evento, nunca o corpo.

Conquistas usam chave única jogador+conquista; progresso é limitado ao objetivo e nunca regride. `unlocked_at` é preservado no primeiro desbloqueio. Alterar/ativar um objetivo passa a avaliá-lo no próximo snapshot do jogador; não fabrica progresso retroativo sem métricas confiáveis.

## Segurança administrativa
Configurações e conquistas exigem conta autenticada e papel admin verificado no banco/servidor. A conta indicada pelo proprietário foi reservada para atribuição automática **somente após confirmação do e-mail**; qualquer outra conta não recebe papel. O primeiro login do proprietário está pendente. Não há senha administrativa fixa ou permissão baseada em localStorage.

## Ainda não verificado
- JAR, hooks e leitura de registros da versão realmente instalada.
- Sincronização ponta a ponta com servidor real, catálogo real e consentimentos reais.
- Login do proprietário por Google/Lovable e primeiro recebimento externo após publicação.
- Recompensas no Minecraft e objetivos baseados em coleções/locais específicos: dependem das definições e suporte do adaptador.

## Verificações realizadas
- 12 testes das regras de privacidade, disponibilidade, alvos, UUID, métricas e HMAC passaram.
- Todas as páginas públicas abriram em 1044×773 e 390×844 sem erros de execução nem rolagem horizontal; filtros e redirecionamentos antigos foram exercitados.
- Conta temporária comum teve o painel recusado; após concessão temporária de admin, criação/edição/exclusão de conquista, consulta de desbloqueios e gravação/releitura das configurações passaram. Papel temporário e conquista de teste foram removidos.
- Uma segunda sessão de visitante recebeu a alteração administrativa e a restauração do texto original.
- Endpoint sem segredo retornou 503 sem gravar. Privilegios anônimos de escrita e escrita de gameplay pelo navegador foram conferidos como negados.
- Nenhum Pokémon ou jogador fictício foi inserido. Os testes de gameplay completo permanecem pendentes do servidor real.

## Status do servidor

Depois de aplicar a migração `0005_minecraft_server_heartbeat`, envie um heartbeat ao
mesmo endpoint assinado de sincronização, inclusive quando não houver jogadores.
Envie a cada 60 segundos e, quando possível, envie `online: false` no desligamento.

```json
{
  "kind": "heartbeat",
  "server_id": "cobblesouls",
  "observed_at": "2026-11-30T20:00:00Z",
  "online": true,
  "online_players": 0,
  "minecraft_version": "1.21.1",
  "mod_version": "versão do JAR instalado"
}
```

Use em `observed_at` o instante da observação em UTC. Mantenha esse campo
quando reenviar o mesmo heartbeat. O backend ignora observações repetidas,
fora de ordem, com mais de 120 segundos ou mais de 30 segundos no futuro.
`online_players` pode ser omitido quando a contagem for desconhecida.
A página `/server` indica status indisponível sem um heartbeat recente.
