import { useEffect, useState } from "react";
import defaultLogo from "@/assets/cobblesouls-logo.png.asset.json";

const KEY = "cobblesouls.state.v4";
const EVT = "cobblesouls:state";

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
  // winners keyed by "round:matchIndex" — round 0 is first set of matches (uses slots)
  // winners["r:i"] = playerId who won match i in round r (becomes input to round r+1)
  winners: Record<string, string | null>;
  // matchPoints keyed by "round:playerSlotIndex" — admin-typed points for each side of each match.
  // Higher value = green (winner visual), lower = red. Independent from ranking.points.
  matchPoints: Record<string, number>;
};

export type Settings = {
  logoUrl: string;
  ranksTitle: string;
  ranksSubtitle: string;
  ranksCount: number;
  ligaTitles: Record<Liga, string>;
};

export type State = {
  ranking: Player[];
  brackets: Record<Liga, Bracket>;
  settings: Settings;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const skinUrl = (name: string) =>
  `https://mc-heads.net/avatar/${encodeURIComponent(name || "Steve")}/64`;

const seedRanking = (): Player[] =>
  ["DiZinGrZ", "PixelKing", "BlazeAce", "AzulOnda", "ThunderBr",
   "PsyMaster", "GhostKira", "IronDrake", "MoonSlash", "PixelNoob"
  ].map((n, i) => ({ id: uid(), name: n, points: (10 - i) * 12 }));

const seedBracket = (n = 8): Bracket => ({
  slots: Array.from({ length: n }, () => ({ id: uid(), playerId: null })),
  winners: {},
  matchPoints: {},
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
});

const defaultState = (): State => ({
  ranking: seedRanking(),
  brackets: { pokemon: seedBracket(8), monotype: seedBracket(8) },
  settings: defaultSettings(),
});

function normalizeBracket(b: any): Bracket {
  if (Array.isArray(b)) return { slots: b, winners: {} };
  if (b && Array.isArray(b.slots)) return { slots: b.slots, winners: b.winners ?? {} };
  return seedBracket(8);
}

function load(): State {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem("cobblesouls.state.v2");
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    return {
      ranking: parsed.ranking ?? def.ranking,
      brackets: {
        pokemon: normalizeBracket(parsed.brackets?.pokemon),
        monotype: normalizeBracket(parsed.brackets?.monotype),
      },
      settings: { ...def.settings, ...(parsed.settings ?? {}),
        logoUrl: parsed.settings?.logoUrl || def.settings.logoUrl,
        ligaTitles: { ...def.settings.ligaTitles, ...(parsed.settings?.ligaTitles ?? {}) },
        ligaPoints: {
          pokemon: { ...def.settings.ligaPoints.pokemon, ...(parsed.settings?.ligaPoints?.pokemon ?? {}) },
          monotype: { ...def.settings.ligaPoints.monotype, ...(parsed.settings?.ligaPoints?.monotype ?? {}) },
        },
      },
    };
  } catch {
    return defaultState();
  }
}

function save(s: State) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent(EVT));
}

export function useStore() {
  const [state, setState] = useState<State>(() => load());
  useEffect(() => {
    const refresh = () => setState(load());
    window.addEventListener(EVT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return state;
}

// Compute number of rounds (columns of matches) for bracket of N slots
export function totalRounds(n: number): number {
  return Math.max(1, Math.ceil(Math.log2(Math.max(2, n))));
}

// Returns number of matches per round (round 0 = first matches)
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
  get: load,
  set: (updater: (s: State) => State) => save(updater(load())),
  saveAll: (s: State) => save(s),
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

// --- Auth ---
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
