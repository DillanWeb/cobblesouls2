import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import defaultLogo from "@/assets/cobblesouls-logo.png.asset.json";

export type Liga = "pokemon" | "monotype";

export type Player = {
  id: string;
  name: string;
  avatar?: string;
  points: number;
};

export type BracketSlot = {
  id: string;
  playerId: string | null;
};

export type Bracket = {
  slots: BracketSlot[];
  winners: Record<string, string | null>;
  matchPoints: Record<string, number>;
};

export type Contributor = {
  id: string;
  name: string;
  avatar?: string;
  note?: string;
};

// ===== Nations League =====
export type NationsMatch = {
  id: string;
  homeId: string | null;
  awayId: string | null;
  homeScore?: number;
  awayScore?: number;
  tiebreakWinnerId?: string | null;
  played: boolean;
};

export type NationsGroup = {
  id: string;
  name: string;
  playerIds: (string | null)[];
  matches: NationsMatch[];
};

export type NationsKoRound = {
  id: string;
  name: string;
  matches: NationsMatch[];
};

export type NationsKO = {
  generated: boolean;
  rounds: NationsKoRound[];
  thirdPlace: NationsMatch | null;
};

export type NationsLeague = {
  name: string;
  subtitle: string;
  description: string;
  groupsCount: number;
  playersPerGroup: number;
  qualifyPerGroup: number;
  tiebreakRule: string;
  winPoints: number;
  lossPoints: number;
  includeRoundOf16: boolean;
  includeThirdPlace: boolean;
  groups: NationsGroup[];
  ko: NationsKO;
};

export type Settings = {
  logoUrl: string;
  ranksTitle: string;
  ranksSubtitle: string;
  ranksCount: number;
  ligaTitles: Record<Liga, string>;
  serverIp: string;
  texts: SiteTexts;
};

export type SiteTexts = {
  // Home
  homeHeroTitle: string;
  homeHeroSubtitle: string;
  homeExploreTitle: string;
  homeDiscordUrl: string;
  homeCardComoFuncionaTitle: string;
  homeCardComoFuncionaDesc: string;
  homeCardSobreTitle: string;
  homeCardSobreDesc: string;
  homeCardModpackTitle: string;
  homeCardModpackDesc: string;
  homeCardRegrasTitle: string;
  homeCardRegrasDesc: string;
  homeCardRanksTitle: string;
  homeCardRanksDesc: string;
  homeCardLigasTitle: string;
  homeCardLigasDesc: string;
  newsEnabled: boolean;
  newsTitle: string;
  newsBody: string;
  // Como Funciona
  comoFuncionaTitle: string;
  comoFuncionaSubtitle: string;
  comoFuncionaIntroTitle: string;
  comoFuncionaIntroBody: string;
  comoFuncionaPontos: string;
  comoFuncionaEventos: string;
  comoFuncionaCompetitivo: string;
  comoFuncionaPremiacao: string;
  comoFuncionaLaunchDate: string;
  comoFuncionaLaunchTime: string;
  comoFuncionaLaunchTagline: string;
  comoFuncionaThanks: string;
  comoFuncionaFarewell: string;
  // Regras
  regrasIntro: string;
  regrasBanner: string;
  regrasRule1Title: string;
  regrasRule1Desc: string;
  regrasRule2Title: string;
  regrasRule2Desc: string;
  regrasRule3Title: string;
  regrasRule3Desc: string;
  regrasTone: string;
  regrasFooter: string;
  // Ligas
  ligaPokemonAbout: string;
  ligaPokemonNote: string;
  ligaPokemonRules: string;
  ligaMonotypeAbout: string;
  ligaMonotypeNote: string;
  ligaMonotypeRules: string;
  ligaMonotypeCoringa: string;
  ligasHealWarning: string;
  // Modpack
  modpackTitle: string;
  modpackSubtitle: string;
  modpackOriginalDescription: string;
  modpackPirataDescription: string;
  modpackOriginalUrl: string;
  modpackPirataUrl: string;
  modrinthUrl: string;
  // Sobre
  sobreTitle: string;
  sobreSubtitle: string;
  sobreCreatorName: string;
  sobreCreatorAvatar: string;
  sobreCreatorDescription: string;
  sobreHighlight1: string;
  sobreHighlight2: string;
  sobreHighlight3: string;
  sobreFarewell: string;
};


export type State = {
  ranking: Player[];
  brackets: Record<Liga, Bracket>;
  settings: Settings;
  contributors: Contributor[];
  nations: NationsLeague;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const skinUrl = (name: string) =>
  `https://crafthead.net/helm/${encodeURIComponent(name || "Steve")}/64`;

const seedRanking = (): Player[] =>
  ["DiZinGrZ", "PixelKing", "BlazeAce", "AzulOnda", "ThunderBr",
   "PsyMaster", "GhostKira", "IronDrake", "MoonSlash", "PixelNoob"
  ].map((n, i) => ({ id: uid(), name: n, points: (10 - i) * 12 }));

const seedBracket = (n = 8): Bracket => ({
  slots: Array.from({ length: n }, () => ({ id: uid(), playerId: null })),
  winners: {},
  matchPoints: {},
});

// ===== Nations League helpers =====
const GROUP_LETTERS = "ABCDEFGHIJKLMNOP";

export function generateRoundRobin(playerIds: (string | null)[]): NationsMatch[] {
  const matches: NationsMatch[] = [];
  for (let i = 0; i < playerIds.length; i++) {
    for (let j = i + 1; j < playerIds.length; j++) {
      matches.push({
        id: uid(),
        homeId: playerIds[i] ?? null,
        awayId: playerIds[j] ?? null,
        played: false,
      });
    }
  }
  return matches;
}

export function buildEmptyGroups(count: number, perGroup: number): NationsGroup[] {
  const c = Math.max(1, Math.min(16, Math.floor(count)));
  const p = Math.max(2, Math.min(16, Math.floor(perGroup)));
  return Array.from({ length: c }, (_, i) => {
    const playerIds = Array.from({ length: p }, () => null as string | null);
    return {
      id: uid(),
      name: `Grupo ${GROUP_LETTERS[i] ?? i + 1}`,
      playerIds,
      matches: generateRoundRobin(playerIds),
    };
  });
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function resolveMatchWinner(m: NationsMatch): string | null {
  if (!m.homeId || !m.awayId) return null;
  if (m.homeScore === undefined || m.awayScore === undefined) return null;
  if (m.homeScore > m.awayScore) return m.homeId;
  if (m.awayScore > m.homeScore) return m.awayId;
  return m.tiebreakWinnerId ?? null;
}

export type Standing = {
  playerId: string | null;
  played: number;
  wins: number;
  losses: number;
  points: number;
};

export function computeStandings(
  group: NationsGroup,
  winPoints = 2,
  lossPoints = 0,
): Standing[] {
  const map = new Map<string, Standing>();
  for (const pid of group.playerIds) {
    if (!pid) continue;
    map.set(pid, { playerId: pid, played: 0, wins: 0, losses: 0, points: 0 });
  }
  for (const m of group.matches) {
    const winner = resolveMatchWinner(m);
    if (!winner) continue;
    const loser = winner === m.homeId ? m.awayId : m.homeId;
    const w = winner ? map.get(winner) : null;
    const l = loser ? map.get(loser) : null;
    if (w) { w.played++; w.wins++; w.points += winPoints; }
    if (l) { l.played++; l.losses++; l.points += lossPoints; }
  }
  return [...map.values()].sort(
    (a, b) => b.points - a.points || b.wins - a.wins || a.played - b.played,
  );
}

function koRoundName(matchCount: number, includeR16: boolean): string {
  if (matchCount === 1) return "Final";
  if (matchCount === 2) return "Semifinais";
  if (matchCount === 4) return "Quartas de Final";
  if (matchCount === 8 && includeR16) return "Oitavas de Final";
  return `Rodada (${matchCount} jogos)`;
}

export function buildKnockoutFromGroups(
  groups: NationsGroup[],
  qualifyPerGroup: number,
  includeR16: boolean,
  includeThirdPlace: boolean,
): NationsKO {
  // qualified[g] = array of playerIds ordered by standing
  const qualified: (string | null)[][] = groups.map((g) => {
    const st = computeStandings(g);
    return Array.from({ length: qualifyPerGroup }, (_, i) => st[i]?.playerId ?? null);
  });
  // Flatten into seeding: 1A,2B,1B,2A,1C,2D,1D,2C ... simple zig-zag
  const seeds: (string | null)[] = [];
  const G = groups.length;
  for (let g = 0; g < G; g += 2) {
    for (let pos = 0; pos < qualifyPerGroup; pos++) {
      const a = qualified[g]?.[pos] ?? null;
      const b = qualified[g + 1]?.[qualifyPerGroup - 1 - pos] ?? null;
      seeds.push(a, b);
    }
  }
  // Pad to power of 2
  let size = 2;
  while (size < seeds.length) size *= 2;
  while (seeds.length < size) seeds.push(null);

  // Build rounds
  const rounds: NationsKoRound[] = [];
  let currentIds: (string | null)[] = seeds;
  while (currentIds.length >= 2) {
    const matchCount = currentIds.length / 2;
    if (matchCount === 8 && !includeR16) {
      // skip R16: collapse to quarters by picking first 8 seeds only
      currentIds = currentIds.slice(0, 8);
      continue;
    }
    const matches: NationsMatch[] = [];
    for (let i = 0; i < matchCount; i++) {
      matches.push({
        id: uid(),
        homeId: currentIds[i * 2] ?? null,
        awayId: currentIds[i * 2 + 1] ?? null,
        played: false,
      });
    }
    rounds.push({
      id: uid(),
      name: koRoundName(matchCount, includeR16),
      matches,
    });
    currentIds = Array.from({ length: matchCount }, () => null);
  }
  const thirdPlace: NationsMatch | null = includeThirdPlace
    ? { id: uid(), homeId: null, awayId: null, played: false }
    : null;
  return { generated: true, rounds, thirdPlace };
}

const defaultTexts = (): SiteTexts => ({
  homeHeroTitle: "CobbleSouls",
  homeHeroSubtitle: "O servidor brasileiro de Cobblemon onde treinadores forjam suas almas em batalhas épicas.",
  homeExploreTitle: "Explore o mundo",
  homeDiscordUrl: "https://discord.gg/QDMGHhsrSw",
  homeCardComoFuncionaTitle: "Como Funciona",
  homeCardComoFuncionaDesc: "Entenda a temporada, pontos e prêmios.",
  homeCardSobreTitle: "Sobre Nós",
  homeCardSobreDesc: "Nossa missão e objetivo com a comunidade.",
  homeCardModpackTitle: "Modpack",
  homeCardModpackDesc: "Original Modrinth ou pirata via pasta.",
  homeCardRegrasTitle: "Regras",
  homeCardRegrasDesc: "Conduta, cheats, construção e mais.",
  homeCardRanksTitle: "Ranks",
  homeCardRanksDesc: "Pontos acumulados por jogador",
  homeCardLigasTitle: "Ligas",
  homeCardLigasDesc: "LIGA POKEMON E LIGA MONOTYPE",
  newsEnabled: false,
  newsTitle: "Aviso",
  newsBody: "",
  comoFuncionaTitle: "Como Funciona o CobbleSouls",
  comoFuncionaSubtitle: "Progressão, torneios e competição saudável.",
  comoFuncionaIntroTitle: "O QUE É O COBBLESOULS?",
  comoFuncionaIntroBody:
    "O CobbleSouls é um servidor focado em progressão, torneios e competição saudável. Durante a temporada, os jogadores acumulam pontos através de diversas atividades, disputam eventos e competem para alcançar o topo do ranking geral.",
  comoFuncionaPontos:
    "Completar a Pokédex\nCapturar Pokémon\nCapturar Shinys\nParticipar de torneios\nEventos e desafios do servidor\nAtividades especiais da temporada",
  comoFuncionaEventos:
    "Shiny Boost\nTaxa de Captura 2x\nItens Raros\nPoções de XP\nSpawn de Pokémon Raros\nEventos Temáticos",
  comoFuncionaCompetitivo:
    "Torneios concedem pontos\nRanking geral acumulativo\nTroféus exclusivos para campeões\nHistórico de campeões registrado dentro do jogo",
  comoFuncionaPremiacao:
    "Ao final da temporada, o jogador com mais pontos será coroado Campeão da Temporada.\nPremiação: R$ 50,00 paga diretamente do meu bolso. (Não sou rico não 😅)",
  comoFuncionaLaunchDate: "30 DE JUNHO",
  comoFuncionaLaunchTime: "EM BREVE",
  comoFuncionaLaunchTagline: "Sua jornada começa aqui.",
  comoFuncionaThanks: "Agradeço de coração a todos que decidiram participar e acreditar nesse projeto.",
  comoFuncionaFarewell: "Nos vemos no CobbleSouls! ⚡❤️",
  regrasIntro:
    "Não existe nenhuma regra excepcional que deve ser seguida.\nNo geral, tenham bom senso. Todos querem jogar para se divertir, tente não estragar isso.",
  regrasBanner:
    "✦ PARA MANTER A ORDEM E O PROPÓSITO DE UM JOGO DIVERTIDO, ✦\nTEMOS APENAS AS SEGUINTES REGRAS BÁSICAS:",
  regrasRule1Title: "Não use Cheat / Não trapaceie",
  regrasRule1Desc: "Qualquer tipo de vantagem indevida é proibida. Jogue limpo!",
  regrasRule2Title: "Não estrague o jogo de outro jogador",
  regrasRule2Desc: "Respeite os outros jogadores e não atrapalhe a diversão de ninguém.",
  regrasRule3Title: "Sem roubo",
  regrasRule3Desc: "Não roube itens, Pokémon ou qualquer coisa que não seja sua.",
  regrasTone:
    "Matar o amiguinho na casa dele uma ou duas vezes ainda tá na esportiva, mas explodir a casa do mano já é pesar demais a mão.\n\n✦ BOM SENSO, RESPEITO E DIVERSÃO ACIMA DE TUDO! ✦",
  regrasFooter: "Vamos jogar, competir e nos divertir! | Seja um verdadeiro treinador!",
  ligaPokemonAbout:
    "A Liga Pokémon é um campeonato competitivo aberto, onde os jogadores montam suas melhores equipes e disputam batalhas oficiais em busca do título da temporada. Estratégia, preparo e consistência serão essenciais para alcançar o topo.",
  ligaPokemonNote:
    "OBS: O torneio segue o formato competitivo oficial. Monte seu melhor time, ajuste sua estratégia e prove que você é o treinador mais forte da temporada!",
  ligaPokemonRules:
    "Monte livremente sua equipe para cada confronto.\nBatalhas em formato oficial de torneios.\nO campeão será coroado ao final da temporada.",
  ligaMonotypeAbout:
    "A Liga Monotype é um campeonato competitivo onde cada jogador deve usar apenas Pokémon do seu elemento sorteado no início da temporada. Estratégia, conhecimento e dedicação serão essenciais para conquistar o título!",
  ligaMonotypeNote:
    "OBS: O torneio será no modo Doubles (ou Batalhas Duplas), com 2 Pokémon na equipe (não 2 players). Monte sua dupla, crie estratégias e conquiste a vitória juntos!",
  ligaMonotypeRules:
    "Use apenas Pokémon do seu elemento sorteado.\nBatalhas em formato oficial de torneios.\nO campeão será coroado ao final da temporada.",
  ligaMonotypeCoringa:
    "Pokémon Coringa: você pode ter 1 Pokémon coringa de qualquer tipo! Equipe: 5 do elemento sorteado + 1 coringa. Você também pode BANIR 1 tipo de elemento que não gosta.",
  ligasHealWarning:
    "Em nenhum dos torneios será permitido o uso de itens de cura.",
  modpackTitle: "Modpack",
  modpackSubtitle: "Escolha sua versão e prepare seu .minecraft para a aventura.",
  modpackOriginalDescription:
    "A instalação do ModPack é realizada através do Launcher Modrinth. Baixe o arquivo e importe no Modrinth para começar a jogar.",
  modpackPirataDescription:
    "Instalação manual. Basta arrastar todas as pastas para o seu .minecraft.",
  modpackOriginalUrl: "https://drive.google.com/file/d/1J_jFWZNu7az_uZZ21-tVYbH2tp80yod2/view?usp=sharing",
  modpackPirataUrl: "https://drive.google.com/file/d/1rvKK4TPonq8yb-aKOOq4_dV1dBwMxXMR/view?usp=sharing",
  modrinthUrl: "https://modrinth.com/app",
  sobreTitle: "Sobre Nós",
  sobreSubtitle: "Conheça quem criou o CobbleSouls.",
  sobreCreatorName: "DiZin",
  sobreCreatorAvatar: "https://crafthead.net/helm/DiZinGrZ/128",
  sobreCreatorDescription:
    "O CobbleSouls foi feito por DiZin, pensado para trazer uma experiência competitiva divertida, organizada e cheia de personalidade para a comunidade. A proposta é reunir eventos, ligas e disputas marcantes em um só lugar.",
  sobreHighlight1: "Feito por DiZin com foco em competição, eventos e diversão.",
  sobreHighlight2: "Um projeto criado para unir Pokémon e Minecraft em uma temporada marcante.",
  sobreHighlight3: "Cada detalhe foi pensado para entregar uma experiência única para a comunidade.",
  sobreFarewell: "Nos vemos no CobbleSouls! ⚡❤️",
});

const defaultSettings = (): Settings => ({
  logoUrl: defaultLogo.url,
  ranksTitle: "Ganhadores de Evento",
  ranksSubtitle: "— TOP 10 —",
  ranksCount: 10,
  ligaTitles: {
    pokemon: "Chave do Torneio — Liga Pokémon",
    monotype: "Chave do Torneio — Liga Monotype",
  },
  serverIp: "play.cobblesouls.com.br",
  texts: defaultTexts(),
});


const defaultNations = (): NationsLeague => {
  const groupsCount = 4;
  const playersPerGroup = 4;
  return {
    name: "CobbleSouls Nations League",
    subtitle: "Competição inspirada na Copa do Mundo",
    description:
      "Fase de grupos com sistema de pontos (2 por vitória), mata-mata e grande final.",
    groupsCount,
    playersPerGroup,
    qualifyPerGroup: 2,
    tiebreakRule: "Em caso de empate na partida, faz-se uma batalha extra (melhor de 1) para decidir o vencedor.",
    winPoints: 2,
    lossPoints: 0,
    includeRoundOf16: false,
    includeThirdPlace: true,
    groups: buildEmptyGroups(groupsCount, playersPerGroup),
    ko: { generated: false, rounds: [], thirdPlace: null },
  };
};

const defaultState = (): State => ({
  ranking: seedRanking(),
  brackets: { pokemon: seedBracket(8), monotype: seedBracket(8) },
  settings: defaultSettings(),
  contributors: [],
  nations: defaultNations(),
});

function normalizeBracket(b: any): Bracket {
  if (Array.isArray(b)) return { slots: b, winners: {}, matchPoints: {} };
  if (b && Array.isArray(b.slots)) return { slots: b.slots, winners: b.winners ?? {}, matchPoints: b.matchPoints ?? {} };
  return seedBracket(8);
}

function normalizeNations(n: any): NationsLeague {
  const def = defaultNations();
  if (!n || typeof n !== "object") return def;
  return {
    name: typeof n.name === "string" ? n.name : def.name,
    subtitle: typeof n.subtitle === "string" ? n.subtitle : def.subtitle,
    description: typeof n.description === "string" ? n.description : def.description,
    groupsCount: Number(n.groupsCount) || def.groupsCount,
    playersPerGroup: Number(n.playersPerGroup) || def.playersPerGroup,
    qualifyPerGroup: Number(n.qualifyPerGroup) || def.qualifyPerGroup,
    tiebreakRule: typeof n.tiebreakRule === "string" ? n.tiebreakRule : def.tiebreakRule,
    winPoints: Number.isFinite(Number(n.winPoints)) ? Number(n.winPoints) : def.winPoints,
    lossPoints: Number.isFinite(Number(n.lossPoints)) ? Number(n.lossPoints) : def.lossPoints,
    includeRoundOf16: !!n.includeRoundOf16,
    includeThirdPlace: n.includeThirdPlace !== false,
    groups: Array.isArray(n.groups) && n.groups.length ? n.groups : def.groups,
    ko: n.ko && typeof n.ko === "object"
      ? {
          generated: !!n.ko.generated,
          rounds: Array.isArray(n.ko.rounds) ? n.ko.rounds : [],
          thirdPlace: n.ko.thirdPlace ?? null,
        }
      : def.ko,
  };
}

function normalize(parsed: any): State {
  const def = defaultState();
  if (!parsed || typeof parsed !== "object" || !parsed.ranking) return def;
  return {
    ranking: Array.isArray(parsed.ranking) ? parsed.ranking : def.ranking,
    brackets: {
      pokemon: normalizeBracket(parsed.brackets?.pokemon),
      monotype: normalizeBracket(parsed.brackets?.monotype),
    },
    settings: {
      ...def.settings,
      ...(parsed.settings ?? {}),
      logoUrl: parsed.settings?.logoUrl || def.settings.logoUrl,
      serverIp: parsed.settings?.serverIp || def.settings.serverIp,
      ligaTitles: { ...def.settings.ligaTitles, ...(parsed.settings?.ligaTitles ?? {}) },
      texts: { ...def.settings.texts, ...(parsed.settings?.texts ?? {}) },
    },
    contributors: Array.isArray(parsed.contributors) ? parsed.contributors : def.contributors,
    nations: normalizeNations(parsed.nations),
  };
}

// ---- Singleton in-memory store synced with Supabase ----
const ROW_ID = "singleton";
const CLIENT_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
let currentState: State = defaultState();
const listeners = new Set<(s: State) => void>();
let initialized = false;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPush: State | null = null;
let lastPushAt = 0;

function notify() {
  for (const l of listeners) l(currentState);
}

async function fetchRemote(): Promise<State | null> {
  const { data, error } = await supabase
    .from("site_state")
    .select("data")
    .eq("id", ROW_ID)
    .maybeSingle();
  if (error) {
    console.error("[store] fetch failed", error);
    return null;
  }
  if (!data || !data.data || Object.keys(data.data as object).length === 0) return null;
  return normalize(data.data);
}

async function pushRemote(s: State) {
  lastPushAt = Date.now();
  const payload = { ...(s as any), __clientId: CLIENT_ID, __ts: lastPushAt };
  const { error } = await supabase
    .from("site_state")
    .upsert({ id: ROW_ID, data: payload as any, updated_at: new Date().toISOString() });
  if (error) console.error("[store] push failed", error);
}

function schedulePush(s: State) {
  pendingPush = s;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    if (pendingPush) {
      void pushRemote(pendingPush);
      pendingPush = null;
    }
  }, 250);
}

async function ensureInit() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const remote = await fetchRemote();
  if (remote) {
    currentState = remote;
    notify();
  } else {
    // seed initial row
    currentState = defaultState();
    await pushRemote(currentState);
    notify();
  }
  // realtime subscribe
  supabase
    .channel("site_state-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "site_state" },
      (payload) => {
        const row: any = payload.new ?? payload.old;
        if (!row || row.id !== ROW_ID) return;
        const raw = row.data ?? {};
        // Ignore echoes of our own writes — they can arrive after the local
        // state has already advanced (e.g. while the user is still typing) and
        // would otherwise reset controlled inputs and jump the caret.
        if (raw && raw.__clientId === CLIENT_ID) return;
        // Also ignore stragglers that arrive shortly after we pushed.
        if (Date.now() - lastPushAt < 1500) return;
        // Drop if pending local changes haven't been flushed yet.
        if (pendingPush) return;
        const incoming = normalize(raw);
        currentState = incoming;
        notify();
      },
    )
    .subscribe();
}

export function useStore() {
  const [state, setState] = useState<State>(currentState);
  useEffect(() => {
    void ensureInit();
    const l = (s: State) => setState(s);
    listeners.add(l);
    // sync immediately in case state changed before mount
    setState(currentState);
    return () => { listeners.delete(l); };
  }, []);
  return state;
}

export function totalRounds(n: number): number {
  return Math.max(1, Math.ceil(Math.log2(Math.max(2, n))));
}

export function matchesPerRound(n: number): number[] {
  const rounds = totalRounds(n);
  const arr: number[] = [];
  let m = Math.max(1, Math.ceil(n / 2));
  for (let r = 0; r < rounds; r++) {
    arr.push(m);
    m = Math.max(1, Math.ceil(m / 2));
  }
  return arr;
}

export const store = {
  get: () => currentState,
  set: (updater: (s: State) => State) => {
    const next = updater(currentState);
    currentState = next;
    notify();
    schedulePush(next);
  },
  saveAll: (s: State) => {
    currentState = s;
    notify();
    schedulePush(s);
  },
  avatar: (p?: Player | null) => (p ? p.avatar || skinUrl(p.name) : skinUrl("Steve")),
  uid,
  resizeBracket: (liga: Liga, size: number) => {
    const n = Math.max(2, Math.min(64, Math.floor(size)));
    store.set((s) => {
      const cur = s.brackets[liga];
      let slots: BracketSlot[];
      if (n > cur.slots.length) {
        slots = [...cur.slots, ...Array.from({ length: n - cur.slots.length }, () => ({ id: uid(), playerId: null }))];
      } else {
        slots = cur.slots.slice(0, n);
      }
      return { ...s, brackets: { ...s.brackets, [liga]: { ...cur, slots, winners: {} } } };
    });
  },
};

// --- Admin auth (client-side only, gates the admin UI in the user's browser) ---
const AUTH_KEY = "cobblesouls.auth.v1";
const RL_KEY = "cobblesouls.auth.rl";

async function sha256(s: string): Promise<string> {
  const buf = new TextEncoder().encode(s);
  const h = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const EXPECTED_HASH_PROMISE = sha256("cobblesoulsAdmin:admin102030");

export function isAuthed() {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(AUTH_KEY) === "1";
}

export async function login(u: string, p: string): Promise<{ ok: boolean; waitMs?: number }> {
  const now = Date.now();
  const rlRaw = localStorage.getItem(RL_KEY);
  const rl: { fails: number; until: number } = rlRaw ? JSON.parse(rlRaw) : { fails: 0, until: 0 };
  if (rl.until > now) return { ok: false, waitMs: rl.until - now };

  const attempt = await sha256(`${u}:${p}`);
  const expected = await EXPECTED_HASH_PROMISE;
  let diff = attempt.length ^ expected.length;
  for (let i = 0; i < Math.max(attempt.length, expected.length); i++) {
    diff |= (attempt.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }
  if (diff === 0) {
    sessionStorage.setItem(AUTH_KEY, "1");
    localStorage.removeItem(RL_KEY);
    return { ok: true };
  }
  const fails = rl.fails + 1;
  const until = fails >= 5 ? now + 30_000 : 0;
  localStorage.setItem(RL_KEY, JSON.stringify({ fails: fails >= 5 ? 0 : fails, until }));
  await new Promise((r) => setTimeout(r, 400));
  return { ok: false, waitMs: until ? until - now : undefined };
}

export function logout() {
  sessionStorage.removeItem(AUTH_KEY);
}
