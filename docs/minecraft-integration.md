# Integração CobbleSouls × Minecraft — Guia Técnico v1.1

## 1. Visão geral e princípios de segurança
O portal possui endpoints assinados, contas com confirmação de e-mail e TOTP e vinculação. O projeto Java real está em `mods/cobblesouls-integration/`; sua compilação inicial para Fabric/Minecraft 1.21.1 e Cobblemon 1.8.4 passou. Não há conexão validada com o servidor Minecraft real; catálogo, perfis e status não devem apresentar dados fictícios. Consulte o README do mod para instalação, limitações e pendências dos últimos ajustes.

Princípios obrigatórios:
- **Minecraft é a única fonte oficial de gameplay:** o navegador nunca grava estatísticas, coleção, atividades, status do servidor ou confirmação de vínculo.
- **Mod exclusivamente server-side:** nenhuma chave secreta ou lógica de assinatura pode entrar no modpack do jogador, em Git público ou no navegador.
- **Identidade por UUID oficial do servidor:** o site nunca deriva UUID a partir do nickname; usa sempre o UUID reportado pelo servidor (inclusive em servidores offline-mode).
- **Privacidade padrão fechada (`false`):** nada de um jogador é exibido publicamente sem consentimento explícito configurado no Minecraft.
- **Sem sistemas competitivos paralelos:** Liga, Nations League e Rank não existem no site e são rejeitados na validação dos snapshots.
- **Sem presumir disponibilidade:** a Pokédex só exibe disponibilidade real exportada após o carregamento completo dos mods e datapacks do servidor (COBBLEVERSE é apenas referência de modpack Fabric 1.21.1, sem API de gameplay).

---

## 2. Configuração do segredo compartilhado
Todas as requisições do mod Minecraft são autenticadas via **HMAC-SHA256** com um segredo compartilhado de alta entropia.

1. Use o formulário seguro de segredos do projeto, com a opção Gerar para um segredo compartilhado de pelo menos 64 caracteres. Copie o valor no próprio formulário antes de salvá-lo; nunca use o chat para transmitir segredos.
2. No Lovable, salve esse valor em **Project Settings → Secrets → `MINECRAFT_SYNC_SECRET`** e **publique o app** para que a produção passe a usar o segredo.
3. No servidor Minecraft, configure o mesmo valor na variável de ambiente privada `COBBLESOULS_SYNC_SECRET` do serviço. O novo mod não lê segredos do arquivo JSON. Defina `enabled: true` em `config/cobblesouls-integration.json`, fora do modpack dos jogadores.

Enquanto `MINECRAFT_SYNC_SECRET` não estiver configurado, ambos os endpoints retornam **`503 {"error":"integration_not_configured"}`** sem gravar nenhum dado.

### URLs base (somente HTTPS)
- URL publicada principal: `https://cobblesouls2.lovable.app`
- URL estável imutável (recomendada para o mod): `https://project--fa85c692-fbd1-48fc-9208-1034601d16c9.lovable.app`

---

## 3. Assinatura HMAC-SHA256 e proteção anti-replay
Toda chamada `POST` deve enviar exatamente estes cabeçalhos:
- `Content-Type: application/json`
- `X-Minecraft-Timestamp`: timestamp Unix UTC em segundos, exatamente **10 dígitos** (ex.: `1796220000`).
- `X-Minecraft-Signature`: `sha256=` seguido do HMAC-SHA256 em **hexadecimal minúsculo (64 caracteres)** calculado sobre:
  ```text
  <X-Minecraft-Timestamp> + "." + <corpo JSON bruto em UTF-8 exatamente como enviado>
  ```

Regras aplicadas pelo servidor antes de tocar no banco:
- A assinatura é verificada com comparação em tempo constante (`crypto.subtle.verify`).
- O timestamp precisa estar dentro de **±300 segundos (5 minutos)** do relógio UTC do servidor (mantenha NTP ativo na máquina do Minecraft).
- Todas as respostas incluem `Cache-Control: no-store` e `X-Content-Type-Options: nosniff`, sem CORS de escrita.
- Segredos e corpos de requisição nunca são gravados nos logs do servidor.

### Exemplo de assinatura em Java (mod Fabric)
```java
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

public final class CobbleSoulsSigner {
  public static String timestampSeconds() {
    return String.valueOf(Instant.now().getEpochSecond());
  }

  public static String sign(String secret, String timestamp, String rawJsonBody) throws Exception {
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    byte[] digest = mac.doFinal((timestamp + "." + rawJsonBody).getBytes(StandardCharsets.UTF_8));
    StringBuilder hex = new StringBuilder("sha256=");
    for (byte b : digest) {
      hex.append(String.format("%02x", b));
    }
    return hex.toString();
  }
}
```

### Exemplo de teste rápido com `curl`
```bash
SECRET="SEU_SEGREDO_PRIVADO"
URL="https://cobblesouls2.lovable.app/api/public/minecraft/sync"
TS=$(date +%s)
BODY='{"kind":"heartbeat","server_id":"cobblesouls","observed_at":"2026-12-02T14:00:00Z","online":true,"online_players":0,"minecraft_version":"1.21.1","mod_version":"0.1.0"}'
SIG="sha256=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$SECRET" | awk '{print $2}')"

curl -i -X POST "$URL" \
  -H "Content-Type: application/json" \
  -H "X-Minecraft-Timestamp: $TS" \
  -H "X-Minecraft-Signature: $SIG" \
  --data-raw "$BODY"
```

---

## 4. Mapa de endpoints e limites

| Endpoint | Finalidade | Limite de corpo | Limite de taxa persistente |
| --- | --- | --- | --- |
| `POST /api/public/minecraft/link` | Confirmar código de vinculação executado no jogo | 4 KB | 60 req/min |
| `POST /api/public/minecraft/sync` (`kind: "heartbeat"`) | Atualizar status online/offline na página `/server` | 4 KB | 20 req/min |
| `POST /api/public/minecraft/sync` (`kind: "catalog"` ou `"player"`) | Importar catálogo da Pokédex ou snapshot de jogador | 4 MB | 120 req/min |

### Códigos HTTP comuns e ação recomendada no mod
- `200`: operação concluída (verifique `status`: `confirmed`, `applied`, `duplicate`, `stale` ou `ignored`).
- `400` / `413` / `415` / `422`: erro de formato, tamanho ou esquema Zod — **não** reenvie o mesmo payload sem corrigir o mod.
- `401`: assinatura inválida ou relógio fora da janela de 5 min — verifique `MINECRAFT_SYNC_SECRET` e NTP.
- `409`: conflito de negócio ou `event_id_conflict` (mesmo `event_id` com corpo diferente) — consulte o `status`/`error` retornado.
- `429`: limite de taxa atingido — aguarde o próximo minuto com backoff exponencial.
- `503`: segredo não configurado ou indisponibilidade temporária — mantenha na fila em disco e tente novamente com backoff.

---

## 5. Fluxo 1 — Vinculação de conta (`/cobblesouls link <CODIGO>`)
Endpoint: `POST /api/public/minecraft/link`  
Esquema validado: `linkConfirmationSchema` em `src/lib/account/schemas.ts`.

### Como funciona
1. O jogador entra na conta do site (e-mail confirmado e, se ativo, 2FA validado) e acessa `/minecraft/link`.
2. O jogador informa seu nickname Java (`^[A-Za-z0-9_]{3,16}$`). O site gera um código temporário `CS-<20 hex maiúsculos>` válido por **10 minutos** e de **uso único** (limite de 3 códigos a cada 15 minutos por conta). Apenas o hash SHA-256 do código é gravado no banco; o código nunca é reexibido.
3. Dentro do servidor Minecraft, somente após o jogador estar autenticado na sessão do servidor (online-mode ou login do plugin de autenticação em offline-mode), o jogador executa:
   ```text
   /cobblesouls link CS-0123456789ABCDEF0123
   ```
4. O mod valida que o comando veio de um jogador real e autenticado, gera um `event_id` UUID v4 e envia a confirmação assinada:
   ```json
   {
     "kind": "link_confirm",
     "server_id": "cobblesouls",
     "event_id": "550e8400-e29b-41d4-a716-446655440000",
     "code": "CS-0123456789ABCDEF0123",
     "player_uuid": "11111111-2222-4333-8444-555555555555",
     "nickname": "Player_01",
     "identity_mode": "offline",
     "player_authenticated": true
   }
   ```

### Regras e respostas da vinculação
- `player_authenticated` **deve** ser `true` (o mod nunca deve chamar o endpoint antes do jogador concluir o login no servidor).
- `identity_mode` informa se o servidor validou a sessão em `"online"` (Mojang/Microsoft) ou `"offline"` (autenticação local do servidor).
- Cada solicitação permite no máximo **5 tentativas**; na 5ª falha é bloqueada automaticamente.
- Um `user_id` do site só pode ter 1 vínculo por `server_id`, e um `player_uuid` só pode pertencer a 1 conta do site.

| HTTP | Resposta JSON | Significado | Mensagem sugerida ao jogador no jogo |
| --- | --- | --- | --- |
| `200` | `{"status":"confirmed"}` | Vínculo confirmado e auditado | "Conta vinculada com sucesso ao portal CobbleSouls!" |
| `409` | `{"status":"invalid_code"}` | Código inexistente, expirado, cancelado, já usado ou bloqueado | "Código inválido ou expirado. Gere um novo código em /minecraft/link." |
| `409` | `{"status":"identity_mismatch"}` | Nickname no jogo difere do nickname informado no site | "Seu nick no servidor não confere com o informado no site." |
| `409` | `{"status":"already_linked"}` | Conta do site ou UUID Minecraft já vinculado | "Esta conta ou este jogador já possui vínculo ativo." |
| `409` | `{"status":"event_conflict"}` | Mesmo `event_id` reutilizado com corpo diferente | Erro interno do mod (gerar novo UUID por tentativa distinta). |
| `429` | `{"error":"rate_limited"}` | Limite global de 60 confirmações/min atingido | "Muitas solicitações no momento. Tente novamente em 1 minuto." |

---

## 6. Fluxo 2 — Heartbeat de status do servidor (`/server`)
Endpoint: `POST /api/public/minecraft/sync`  
Esquema validado: `heartbeatSchema` em `src/lib/community/server-status.ts`.

Envie um heartbeat a cada **60 segundos**, inclusive quando `online_players` for `0`, e envie `online: false` com `online_players: null` no hook de desligamento do servidor:
```json
{
  "kind": "heartbeat",
  "server_id": "cobblesouls",
  "observed_at": "2026-12-02T14:00:00Z",
  "online": true,
  "online_players": 0,
  "minecraft_version": "1.21.1",
  "mod_version": "0.1.0"
}
```

Regras:
- `observed_at` deve ser ISO 8601 UTC do momento da observação. Mantenha o mesmo `observed_at` ao reenviar o mesmo heartbeat.
- O banco ignora (`{"status":"ignored"}`) observações repetidas, fora de ordem (`<= observed_at` atual), mais antigas que **120 segundos** ou mais de **30 segundos** no futuro.
- Quando `online` for `false`, `online_players` deve ser `null` ou `0`.
- Sem sinal recente (< 120s), a página `/server` exibe **Status do servidor indisponível**.

---

## 7. Fluxo 3 — Sincronização do catálogo Pokédex (`kind: "catalog"`)
Endpoint: `POST /api/public/minecraft/sync`  
Esquema validado: `snapshotSchema` em `src/lib/community/contracts.ts`.

**Ordem obrigatória:** importe o catálogo **primeiro** após a inicialização do servidor (com todos os mods e datapacks já resolvidos) e somente depois envie snapshots de jogadores.

```json
{
  "kind": "catalog",
  "event_id": "550e8400-e29b-41d4-a716-446655440001",
  "version": 1796220000001,
  "installation": {
    "minecraft": "1.21.1",
    "fabric": "0.16.x",
    "cobblemon": "1.8.4",
    "cobbleverse": "versão instalada",
    "mods": ["cobblemon", "cobblesouls-sync"],
    "datapacks": ["vanilla", "cobbleverse-overrides"]
  },
  "pokemon": [
    {
      "id": "cobblemon:pikachu",
      "dex_number": 25,
      "name": "Pikachu",
      "image_url": "https://cdn.exemplo.com/sprites/pikachu.png",
      "primary_type": "electric",
      "secondary_type": null,
      "generation": 1,
      "rarity": "uncommon",
      "legendary": false,
      "mythical": false,
      "regional": false,
      "has_forms": false,
      "availability": "available",
      "source_mod": "cobblemon",
      "details": {
        "description": "Descrição verificada do registro carregado.",
        "height": 0.4,
        "weight": 6.0,
        "abilities": [{ "name": "Static", "hidden": false }],
        "evolutions": [],
        "forms": [],
        "locations": [{ "biome": "minecraft:forest", "time": "day" }]
      }
    }
  ]
}
```

Regras do catálogo:
- Envie sempre o **catálogo completo** (1 a 3000 espécies, sem `id` duplicado). A atualização é atômica em transação PostgreSQL; espécies de versões anteriores ausentes no novo snapshot permanecem no banco marcadas como `unavailable`.
- `availability` aceita: `"available"`, `"unavailable"`, `"conditional"` ou `"unconfigured"` (padrão).
- `image_url` deve ser uma URL **HTTPS pública** (nunca `http://` ou `localhost`).
- `version` deve ser um inteiro positivo estritamente crescente (recomenda-se epoch em milissegundos monotônico persistido em disco).

---

## 8. Fluxo 4 — Sincronização de jogadores (`kind: "player"`)
Endpoint: `POST /api/public/minecraft/sync`  
Esquema validado: `snapshotSchema` em `src/lib/community/contracts.ts`.

```json
{
  "kind": "player",
  "event_id": "550e8400-e29b-41d4-a716-446655440002",
  "version": 1796220060001,
  "player": {
    "id": "11111111-2222-4333-8444-555555555555",
    "nickname": "Player_01",
    "joined_at": "2026-11-01T18:00:00Z",
    "online": true,
    "favorite_pokemon_id": "cobblemon:pikachu",
    "privacy": {
      "profile": false,
      "stats": false,
      "collection": false,
      "history": false,
      "achievements": false
    }
  },
  "metrics": {
    "captures": 12,
    "unique_species": 9,
    "dex_entries": 15,
    "evolutions": 2
  },
  "collection": [
    {
      "id": "22222222-3333-4444-8555-666666666666",
      "pokemon_id": "cobblemon:pikachu",
      "level": 24,
      "form": null,
      "captured_at": "2026-12-02T13:50:00Z",
      "favorite": true,
      "shared": false
    }
  ],
  "activities": [
    {
      "id": "33333333-4444-4555-8666-777777777777",
      "kind": "capture",
      "title": "Capturou Pikachu",
      "occurred_at": "2026-12-02T13:50:00Z",
      "shared": false
    }
  ]
}
```

Regras do snapshot de jogador:
- **Privacidade:** se `privacy.profile` for `false`, nenhuma informação do jogador aparece nas páginas públicas. Coleção, estatísticas, histórico e conquistas também exigem sua flag própria + `profile: true`. Cada item de `collection` e `activities` exige ainda `shared: true`.
- **Métricas aceitas (exatamente estas 11):** `captures`, `unique_species`, `dex_entries`, `evolutions`, `biomes`, `dimensions`, `play_seconds`, `rare_captures`, `legendary_captures`, `alternate_forms`, `community_events`. Inteiros `>= 0` e acumulativos (o banco preserva o maior valor). Omita métricas que o servidor não mede confiavelmente.
- **Coleção:** opcional; quando enviada, representa o snapshot **completo** (até 10.000 instâncias). Omitir preserva a anterior; `[]` limpa a coleção. Todo `pokemon_id` e `favorite_pokemon_id` precisa já existir no catálogo.
- **Atividades:** até 500 por payload; `kind` aceita `joined`, `capture`, `evolution`, `achievement`, `discovery`, `event`. Reenviar com `shared: false` revoga a exibição pública.
- **Presença:** envie heartbeat do jogador a cada 60s enquanto conectado e snapshot no login/logout; o site expira a presença em **120 segundos**.
- **Conquistas:** são avaliadas automaticamente no banco com base nas `metrics` e nas conquistas ativas configuradas em `/admin`. Progresso nunca regride e `unlocked_at` é preservado. Recompensas em texto no painel são descritivas e **não** executam comandos no servidor.

---

## 9. Fila em disco, idempotência e recuperação de falhas
1. Persista em disco a fila pendente e o último `version` por escopo (`catalog` e cada `player_uuid`). Nunca reinicie `version` ao reiniciar o servidor.
2. Ao reenviar após falha de rede (`503`, `429` ou timeout), mantenha **exatamente o mesmo `event_id` e o mesmo corpo JSON**, mas gere **novo `X-Minecraft-Timestamp` e nova `X-Minecraft-Signature`**.
3. O servidor trata automaticamente reenvios:
   - Mesmo `event_id` + mesmo hash do corpo → `200 {"status":"duplicate"}` (pode remover da fila).
   - Mesmo `event_id` + corpo diferente → `409 {"error":"event_id_conflict"}` (erro de implementação no mod).
   - `version` menor ou igual à já aplicada → `200 {"status":"stale"}` (dados preservados, pode remover da fila).

---

## 10. Checklist de ativação em produção
- [ ] Enviar a lista leve da instalação (sem o pacote de > 1 GB): `modrinth.index.json`, lista de arquivos em `mods/`, versões de Minecraft/Fabric/Cobblemon/Cobbleverse e datapacks ativos.
- [ ] Compilar o mod server-side para a versão exata instalada e configurar `config/cobblesouls-sync.json` com permissão restrita.
- [ ] Cadastrar `MINECRAFT_SYNC_SECRET` em **Project Settings → Secrets** e publicar o site.
- [ ] Confirmar relógio sincronizado via NTP no host do servidor Minecraft.
- [ ] Validar 1 heartbeat em `/server`, 1 importação completa de catálogo em `/pokedex` e `/admin`, 1 vinculação real em `/minecraft/link` e 1 snapshot de jogador com consentimento real.

## 11. Fluxo novo: código iniciado no jogo

O mod executa `/cobblesouls link` sem argumentos e envia `kind: "link_init"` para o endpoint de vinculação, com `server_id`, UUID do evento, UUID do jogador, nickname, modo de identidade e sessão autenticada. Não envia `code` na solicitação. O site retorna `status: "created"`, código `CS-` de 20 caracteres hexadecimais e validade de dez minutos. O jogador insere o código na área **Código recebido no Minecraft**. O consumo e a criação do vínculo são atômicos; códigos usados, expirados e duplicidade são recusados. Se a resposta do comando se perder, gerar novo código após o intervalo, pois o código anterior não é reexibido.

A desvinculação própria exige digitar **DESVINCULAR**, conta validada e autenticação por senha/Google nos últimos cinco minutos. Preserva gameplay; remove apenas o vínculo e registra auditoria. Este fluxo precisa de teste positivo com Minecraft real.

## 12. Atualizações de status, perfil e rotação

- Heartbeat aceita `max_players` opcional e a página mostra online/capacidade quando fornecida.
- Snapshot aceita `player.skin_url` HTTPS e `player.last_seen_at` ISO UTC; o mod atual não exporta texturas.
- A chave anterior só é aceita com `MINECRAFT_SYNC_SECRET_PREVIOUS` e `MINECRAFT_SYNC_SECRET_PREVIOUS_UNTIL` válido e ainda futuro. Reiniciar o mod ao trocar a variável do serviço, depois retirar a chave antiga do site.
- O mod bloqueia offline-mode até existir adaptador de autenticação local comprovada.
- Disponibilidade exportada permanece `unconfigured`; resolver regras reais de spawn/obtenção da instalação antes de afirmar `available`.
- O 2FA por e-mail não foi ativado: não substituir a proteção TOTP por um código de login tratado como MFA. O domínio também continua pendente de verificação.
