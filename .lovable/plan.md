## CobbleSouls Nations League

Nova modalidade competitiva inspirada na Copa do Mundo, com fase de grupos, mata-mata configurável e sorteio animado em roleta.

### 1. Estrutura de dados (`src/lib/store.ts`)

Adicionar ao estado global sincronizado via Supabase Realtime:

```ts
type NationsMatch = {
  id: string;
  homeId?: string;
  awayId?: string;
  homeScore?: number;   // pontos da partida (vitória=2, derrota=0)
  awayScore?: number;
  tiebreakWinnerId?: string; // se empate, vencedor pelo critério
  played: boolean;
};

type NationsGroup = {
  id: string;        // "A", "B"...
  name: string;      // editável
  playerIds: string[];
  matches: NationsMatch[]; // round-robin gerado
};

type NationsKO = {
  enabled: boolean;
  rounds: {           // [oitavas?, quartas, semi, (3º?), final]
    name: string;
    matches: NationsMatch[];
  }[];
  thirdPlace: boolean;
};

type NationsLeague = {
  name: string;                  // "CobbleSouls Nations League"
  subtitle: string;
  groupsCount: number;
  playersPerGroup: number;
  qualifyPerGroup: number;
  tiebreakRule: string;          // texto livre: "Melhor de 3", etc.
  includeRoundOf16: boolean;
  groups: NationsGroup[];
  ko: NationsKO;
};
```

Funções utilitárias:
- `generateRoundRobin(playerIds)` → confrontos da fase de grupos.
- `computeStandings(group)` → tabela ordenada (pontos → V → SG fictício pela diferença).
- `shuffleIntoGroups(players, groupsCount, perGroup)` → distribuição aleatória.
- `buildKnockout(qualifiedByGroup, includeR16, thirdPlace)` → cria chaves vazias preenchendo 1ºA×2ºB etc.

### 2. Migration

Nada novo — reaproveita `site_state` (JSON singleton). Apenas estendemos o JSON.

### 3. Nova rota `/nations` (`src/routes/nations.tsx`)

Layout com abas:
- **Visão Geral**: nome/subtítulo da competição, regra de desempate.
- **Fase de Grupos**: um card por grupo com tabela (Pos, Jogador, J, V, D, Pts) + lista de partidas com placar.
- **Mata-mata**: chaveamento (reaproveita estilo de `ligas.tsx`), com aba para 3º lugar quando habilitado.

Visual: hero com `HeroBackground` (arena), tipografia pixel, glassmorphism igual às outras páginas.

### 4. Roleta de sorteio (`src/components/RouletteDraw.tsx`)

Componente modal genérico:
- Recebe `items` (jogadores) e `slots` (ex: grupos × vagas, ou slots da rodada 1).
- Anima ciclando nomes/avatares por ~3s por slot, então fixa o sorteado.
- Ao final dispara callback com a distribuição.
- Usada tanto pela Nations League quanto pelas ligas existentes.

### 5. Admin (`src/routes/admin.tsx`)

Nova seção **"Nations League"** com:
- Inputs: nome, subtítulo, nº grupos, jogadores por grupo, classificados por grupo, critério de desempate (textarea), toggles "Incluir oitavas" e "Disputa de 3º lugar".
- Editor de nomes dos grupos.
- Botão **"Sortear Grupos"** abre roleta usando o ranking atual.
- Editor manual: arrastar/escolher jogador para cada slot do grupo.
- Editor de placares por partida (com botão "Definir vencedor por desempate" quando empate).
- Botão **"Gerar Mata-mata"** após fase de grupos (usa classificação calculada).
- Editor de placares do mata-mata.

Nova subseção em cada liga existente (Pokémon/Monotype):
- Botão **"Sortear 1ª Rodada"** que abre a mesma roleta e preenche `bracket.slots` aleatoriamente a partir do ranking.

### 6. Navbar

Adicionar link "Nations" entre "Ligas" e "Modpack".

### 7. Textos editáveis

Estender `SiteTexts` com `nationsHeroTitle`, `nationsHeroSubtitle`, `nationsAbout`. Campos correspondentes no editor de textos do admin.

### Arquivos a criar/editar

- **Novo**: `src/components/RouletteDraw.tsx`, `src/routes/nations.tsx`.
- **Editar**: `src/lib/store.ts` (tipos + state + helpers), `src/routes/admin.tsx` (novas seções), `src/routes/ligas.tsx` (botão sortear 1ª rodada), `src/components/Navbar.tsx` (link), `src/styles.css` (animação roleta se necessário).

### Notas técnicas

- Tudo persiste via `site_state` singleton, então sincroniza em tempo real para todos os visitantes (mesmo padrão já em uso).
- Round-robin: para N jogadores no grupo gera `N*(N-1)/2` partidas. Pontos: vitória=2, derrota=0; empate exige `tiebreakWinnerId` para virar 2-0 efetivo na tabela.
- Classificação: ordenar por Pontos desc → Vitórias desc → confronto direto (se aplicável) → nome.
- Chaveamento usa o mesmo componente visual já existente em `ligas.tsx` (extrair se necessário) para consistência.
