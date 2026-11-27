import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Trophy,
  Star,
  Key,
  Swords,
  Crown,
  Calendar,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import {
  useStore,
  store,
  matchesPerRound,
  type Liga,
  type Bracket as BracketT,
  type Player,
} from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import { Reveal } from "@/components/Reveal";
import arena from "@/assets/arena.jpg.asset.json";

export const Route = createFileRoute("/ligas")({
  head: () => ({
    meta: [
      { title: "Ligas — CobbleSouls" },
      { name: "description", content: "Liga Pokémon e Liga Monotype: chave do torneio e ranking." },
      { property: "og:title", content: "Ligas Oficiais — CobbleSouls" },
      { property: "og:description", content: "Acompanhe as chaves eliminatórias da Liga Pokémon e Liga Monotype." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LigasPage,
});

const ligaStaticContent: Record<
  Liga,
  {
    aboutTitle: string;
    steps: { icon: typeof Key; title: string; text: string }[];
  }
> = {
  pokemon: {
    aboutTitle: "O que é a Liga Pokémon?",
    steps: [
      { icon: Key, title: "1. Início da Temporada", text: "Os participantes entram na competição e se preparam para os confrontos." },
      { icon: Sparkles, title: "2. Montagem do Time", text: "Cada jogador monta sua equipe e ajusta sua estratégia para o torneio." },
      { icon: Swords, title: "3. Liga Pokémon", text: "Participe das batalhas e avance na chave até a grande final." },
      { icon: Crown, title: "4. Final da Temporada", text: "Ao fim da liga, o melhor treinador é coroado campeão." },
      { icon: Calendar, title: "5. Nova Temporada", text: "Uma nova edição começa com novos confrontos e novos desafiantes." },
    ],
  },
  monotype: {
    aboutTitle: "O que é a Liga Monotype?",
    steps: [
      { icon: Key, title: "1. Início da Temporada", text: "Cada jogador recebe 1 chave para sortear seu elemento Pokémon." },
      { icon: Sparkles, title: "2. Roleta de Elemento", text: "Seu elemento será único e definirá os Pokémon que você pode usar. Você pode BANIR 1 tipo de elemento que não gosta!" },
      { icon: Swords, title: "3. Liga Monotype", text: "Participe dos torneios usando apenas Pokémon do seu elemento e lute pelo título de campeão!" },
      { icon: Crown, title: "4. Fim da Temporada", text: "Após o término da Liga, todos os jogadores se preparam para uma nova jornada." },
      { icon: Calendar, title: "5. Nova Roleta de Elemento", text: "Todos roletam um novo elemento para a próxima temporada competitiva." },
    ],
  },
};


function LigasPage() {
  const [tab, setTab] = useState<Liga>("pokemon");
  const state = useStore();
  const bracket = state.brackets[tab];
  const players = state.ranking;
  const title = state.settings.ligaTitles[tab];
  const content = ligaStaticContent[tab];

  return (
    <main>
      <HeroBackground image={arena.url} minHeight="min-h-[52vh]">
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center flex flex-col items-center justify-center min-h-[calc(52vh-4.5rem)]">
          <div className="soul-pill mb-4 animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-cap-red shadow-[0_0_8px_var(--cap-red)]" />
            <span className="font-pixel text-[9px] uppercase tracking-wider text-cyan-glow">Torneios Eliminatórios</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-glow animate-fade-up">
            Ligas Oficiais
          </h1>
          <p
            className="mt-4 text-base sm:text-lg text-foreground/85 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Enfrente os líderes e torne-se um campeão.
          </p>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex justify-center gap-3 mb-10 flex-wrap">
          {(["pokemon", "monotype"] as const).map((tt) => (
            <button
              key={tt}
              onClick={() => setTab(tt)}
              className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === tt ? "soul-btn-primary" : "soul-btn-ghost text-muted-foreground hover:text-cyan-glow"
              }`}
            >
              {tt === "pokemon" ? "Liga Pokémon" : "Liga Monotype"}
            </button>
          ))}
        </div>

        <LigaDescription liga={tab} content={content} texts={state.settings.texts} />

        <div className="mt-14 mb-8 text-center">
          <span className="font-pixel text-[9px] uppercase tracking-widest text-cyan-glow">Chave Oficial</span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-foreground text-glow flex items-center justify-center gap-2.5">
            <Star className="text-gold" size={22} /> {title}
          </h2>
        </div>

        <div className="soul-panel rounded-2xl p-5 sm:p-7">
          <BracketView bracket={bracket} players={players} />
        </div>
      </div>
    </main>
  );
}

function LigaDescription({
  liga,
  content,
  texts,
}: {
  liga: Liga;
  content: (typeof ligaStaticContent)[Liga];
  texts: import("@/lib/store").SiteTexts;
}) {
  const aboutText = liga === "pokemon" ? texts.ligaPokemonAbout : texts.ligaMonotypeAbout;
  const note = liga === "pokemon" ? texts.ligaPokemonNote : texts.ligaMonotypeNote;
  return (
    <section className="max-w-6xl mx-auto space-y-6">
      <header className="text-center space-y-1.5">
        <span className="font-pixel text-[9px] uppercase tracking-widest text-cyan-glow">
          Explicação de Como Funciona
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-glow">
          {liga === "pokemon" ? "Liga Pokémon" : "Liga Monotype"}
        </h2>
      </header>

      <Reveal>
        <div className="grid lg:grid-cols-[1.45fr_1fr] gap-5">
          <article className="soul-panel rounded-2xl p-6 sm:p-7 flex items-start gap-4">
            <div className="rounded-xl bg-primary/20 border border-cyan-glow/30 p-3 shrink-0">
              <Swords className="text-cyan-glow" size={22} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-cyan-glow mb-2.5">{content.aboutTitle}</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                {aboutText}
              </p>
            </div>
          </article>

          <article className="soul-panel rounded-2xl p-6 sm:p-7">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-xl bg-primary/20 border border-cyan-glow/30 p-2.5">
                <Shield className="text-cyan-glow" size={20} />
              </div>
              <h3 className="text-lg font-bold text-cyan-glow">Regras Principais</h3>
            </div>
            <ul className="space-y-2.5">
              {(liga === "pokemon" ? texts.ligaPokemonRules : texts.ligaMonotypeRules)
                .split("\n").map((l) => l.trim()).filter(Boolean).map((rule: string) => (
                  <li key={rule} className="flex gap-2.5 text-sm text-muted-foreground leading-relaxed">
                    <Users className="text-cyan-glow shrink-0 mt-0.5" size={16} />
                    <span>{rule}</span>
                  </li>
                ))}
            </ul>
          </article>
        </div>
      </Reveal>

      {liga === "monotype" && (
        <div className="soul-panel rounded-2xl border-cyan-glow/45 p-5 sm:p-6 flex items-start gap-4">
          <div className="rounded-xl bg-primary/20 border border-cyan-glow/35 p-3 shrink-0">
            <Sparkles className="text-cyan-glow" size={22} />
          </div>
          <p className="text-sm sm:text-base text-foreground leading-relaxed whitespace-pre-line">
            {texts.ligaMonotypeCoringa}
          </p>
        </div>
      )}

      <Reveal>
        <div className="soul-panel rounded-2xl p-6">
          <h3 className="font-pixel text-[10px] uppercase tracking-widest text-cyan-glow text-center mb-5">
            Jornada da Temporada
          </h3>
          <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
            {content.steps.map((step: { icon: typeof Key; title: string; text: string }) => (
              <article key={step.title} className="rounded-xl glass p-4 h-full hover-lift">
                <div className="flex items-center gap-2 mb-2.5">
                  <step.icon className="text-cyan-glow shrink-0" size={17} />
                  <h4 className="text-sm font-bold text-foreground leading-snug">{step.title}</h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="rounded-2xl border border-cap-red/45 bg-cap-red/10 p-5 flex items-start gap-4">
        <div className="rounded-xl bg-cap-red/20 border border-cap-red/40 p-2.5 shrink-0">
          <Shield className="text-cap-red" size={20} />
        </div>
        <p className="text-sm sm:text-base text-foreground leading-relaxed whitespace-pre-line">
          {texts.ligasHealWarning}
        </p>
      </div>

      <div className="soul-panel rounded-2xl border-cyan-glow/35 p-5 flex items-start gap-4">
        <div className="rounded-xl bg-gold/15 border border-gold/40 p-2.5 shrink-0">
          <Trophy className="text-gold" size={20} />
        </div>
        <p className="text-sm sm:text-base text-foreground leading-relaxed whitespace-pre-line">{note}</p>
      </div>
    </section>
  );
}


function roundLabel(matchCount: number): string {
  if (matchCount === 1) return "Final";
  if (matchCount === 2) return "Semifinais";
  if (matchCount === 4) return "Quartas";
  if (matchCount === 8) return "Oitavas";
  if (matchCount === 16) return "16-avos";
  return `Rodada (${matchCount})`;
}

export function resolvePlayerAt(
  bracket: BracketT,
  byId: Map<string, Player>,
  round: number,
  slot: number,
): Player | null {
  if (round === 0) {
    const s = bracket.slots[slot];
    if (!s || !s.playerId) return null;
    return byId.get(s.playerId) ?? null;
  }
  const id = bracket.winners[`${round - 1}:${slot}`];
  return id ? byId.get(id) ?? null : null;
}

export function BracketView({
  bracket,
  players,
}: {
  bracket: BracketT;
  players: Player[];
}) {
  const byId = new Map(players.map((p) => [p.id, p]));
  const N = bracket.slots.length;
  const mpr = matchesPerRound(N);

  return (
    <div className="overflow-x-auto pb-4">
      <div
        className="grid gap-6 min-w-[800px]"
        style={{ gridTemplateColumns: `repeat(${mpr.length + 1}, minmax(200px, 1fr))` }}
      >
        {mpr.map((m, r) => (
          <div key={r}>
            <h3 className="font-pixel text-[10px] text-center text-cyan-glow mb-4">{roundLabel(m)}</h3>
            <div className="flex flex-col h-full justify-around gap-4">
              {Array.from({ length: m }, (_, i) => {
                const a = resolvePlayerAt(bracket, byId, r, i * 2);
                const b = resolvePlayerAt(bracket, byId, r, i * 2 + 1);
                const aPts = bracket.matchPoints[`${r}:${i * 2}`];
                const bPts = bracket.matchPoints[`${r}:${i * 2 + 1}`];
                return <Match key={i} a={a} b={b} aPts={aPts} bPts={bPts} />;
              })}
            </div>
          </div>
        ))}
        <div>
          <h3 className="font-pixel text-[10px] text-center text-cyan-glow mb-4">Campeão</h3>
          <ChampionCard
            player={(() => {
              const finalRound = mpr.length - 1;
              const id = bracket.winners[`${finalRound}:0`];
              return id ? byId.get(id) ?? null : null;
            })()}
          />
        </div>
      </div>
    </div>
  );
}

function ChampionCard({ player }: { player: Player | null }) {
  return (
    <div className="my-auto rounded-xl border-2 border-gold/65 bg-gradient-to-br from-gold/25 via-gold/10 to-card/70 p-4 text-center box-glow flex flex-col items-center justify-center h-full min-h-[124px] gap-2">
      <Trophy className="text-gold" />
      {player ? (
        <>
          <img
            src={store.avatar(player)}
            alt={player.name}
            className="h-11 w-11 rounded-md pixel-border"
            style={{ imageRendering: "pixelated" }}
          />
          <span className="font-pixel text-[10px] text-gold">{player.name}</span>
        </>
      ) : (
        <span className="font-pixel text-[10px] text-gold">?</span>
      )}
    </div>
  );
}

function Match({
  a,
  b,
  aPts,
  bPts,
}: {
  a: Player | null;
  b: Player | null;
  aPts?: number;
  bPts?: number;
}) {
  const empty = !a && !b;
  // Color sides by admin-entered match points. Higher = green, lower = red.
  let aState: "win" | "loss" | "neutral" = "neutral";
  let bState: "win" | "loss" | "neutral" = "neutral";
  const has = aPts !== undefined || bPts !== undefined;
  const aVal = aPts ?? 0;
  const bVal = bPts ?? 0;
  if (has && aVal !== bVal) {
    aState = aVal > bVal ? "win" : "loss";
    bState = bVal > aVal ? "win" : "loss";
  }
  return (
    <div className={`rounded-md border bg-card/70 overflow-hidden box-glow ${empty ? "border-border/40" : "border-primary/40"}`}>
      <Side p={a} pts={aPts} state={aState} />
      <div className="h-px bg-border/40" />
      <Side p={b} pts={bPts} state={bState} />
    </div>
  );
}

function Side({
  p,
  pts,
  state = "neutral",
}: {
  p: Player | null;
  pts?: number;
  state?: "win" | "loss" | "neutral";
}) {
  if (!p) {
    return <div className="px-3 py-2 text-xs font-pixel text-muted-foreground truncate">?</div>;
  }
  const tint =
    state === "win"
      ? "bg-win/15 text-win border-l-2 border-win"
      : state === "loss"
        ? "bg-loss/12 text-loss border-l-2 border-loss"
        : "text-foreground";
  return (
    <div className={`px-3 py-2 text-xs font-pixel truncate flex items-center gap-2 ${tint}`}>
      <img
        src={store.avatar(p)}
        alt=""
        className="h-5 w-5 rounded-sm shrink-0"
        style={{ imageRendering: "pixelated" }}
      />
      <span className="truncate flex-1">{p.name}</span>
      {pts !== undefined && (
        <span
          className={`text-[10px] ${
            state === "win" ? "text-win" : state === "loss" ? "text-loss" : "text-cyan-glow"
          }`}
        >
          {pts}
        </span>
      )}
    </div>
  );
}
