import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Trophy, Users, Swords, Crown, Medal, Shield } from "lucide-react";
import {
  useStore,
  store,
  computeStandings,
  resolveMatchWinner,
  type Player,
  type NationsGroup,
  type NationsMatch,
  type NationsKoRound,
} from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import { Reveal } from "@/components/Reveal";
import arena from "@/assets/nations-trophy.png.asset.json";

export const Route = createFileRoute("/nations")({
  head: () => ({
    meta: [
      { title: "Nations League — CobbleSouls" },
      {
        name: "description",
        content:
          "CobbleSouls Nations League — fase de grupos, mata-mata e grande final, inspirada na Copa do Mundo.",
      },
      { property: "og:title", content: "Nations League — CobbleSouls" },
      { property: "og:description", content: "Fase de grupos, classificação automática e mata-mata oficial do CobbleSouls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NationsPage,
});

type Tab = "overview" | "groups" | "ko";

function NationsPage() {
  const state = useStore();
  const nl = state.nations;
  const players = state.ranking;
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const [tab, setTab] = useState<Tab>("overview");

  return (
    <main>
      <HeroBackground image={arena.url} minHeight="min-h-[52vh]">
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center flex flex-col items-center justify-center min-h-[calc(52vh-4.5rem)]">
          <div className="soul-pill mb-4 animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-cap-red shadow-[0_0_8px_var(--cap-red)]" />
            <span className="font-pixel text-[9px] uppercase tracking-wider text-cyan-glow">Torneio Internacional</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-glow animate-fade-up">
            {nl.name}
          </h1>
          <p
            className="mt-4 text-base sm:text-lg text-foreground/85 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            {nl.subtitle}
          </p>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex justify-center gap-3 mb-10 flex-wrap">
          {(
            [
              ["overview", "Visão Geral"],
              ["groups", "Fase de Grupos"],
              ["ko", "Mata-mata"],
            ] as [Tab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === t ? "soul-btn-primary" : "soul-btn-ghost text-muted-foreground hover:text-cyan-glow"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "overview" && <Overview />}
        {tab === "groups" && <GroupsView byId={byId} groups={nl.groups} />}
        {tab === "ko" && <KOView byId={byId} />}
      </div>
    </main>
  );
}

function Overview() {
  const state = useStore();
  const nl = state.nations;
  return (
    <section className="max-w-5xl mx-auto space-y-6">
      <Reveal>
        <div className="soul-panel soul-hud-frame rounded-2xl p-6 sm:p-7">
          <h2 className="text-xl font-bold text-cyan-glow mb-3 inline-flex items-center gap-2.5">
            <Trophy className="text-gold" size={20} /> Sobre a competição
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
            {nl.description}
          </p>
        </div>
      </Reveal>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Info icon={Users} label="Grupos" value={String(nl.groupsCount)} />
        <Info icon={Users} label="Por grupo" value={String(nl.playersPerGroup)} />
        <Info icon={Medal} label="Classificados" value={`${nl.qualifyPerGroup} por grupo`} />
        <Info
          icon={Swords}
          label="Pontuação"
          value={`Vitória: ${nl.winPoints} · Derrota: ${nl.lossPoints}`}
        />
      </div>

      <div className="soul-panel rounded-2xl border-cyan-glow/40 p-6">
        <h3 className="text-base font-bold text-cyan-glow mb-2 inline-flex items-center gap-2">
          <Swords size={18} /> Critério de Desempate
        </h3>
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
          {nl.tiebreakRule}
        </p>
      </div>

      <div className="soul-panel rounded-2xl p-6">
        <h3 className="text-base font-bold text-cyan-glow mb-3">Formato</h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
          <li>• Fase de Grupos (round-robin)</li>
          {nl.includeRoundOf16 && <li>• Oitavas de Final</li>}
          <li>• Quartas de Final</li>
          <li>• Semifinais</li>
          {nl.includeThirdPlace && <li>• Disputa de 3º Lugar</li>}
          <li>• Grande Final</li>
        </ul>
      </div>

      <div className="rounded-2xl border border-cap-red/45 bg-cap-red/10 p-5 flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-xl bg-cap-red/20 border border-cap-red/45 flex items-center justify-center shrink-0">
          <Shield className="text-cap-red" size={18} />
        </div>
        <p className="text-sm text-foreground">
          Em nenhum dos torneios será permitido o uso de itens de cura.
        </p>
      </div>

      <div className="soul-panel rounded-2xl border-cyan-glow/40 p-5 flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-xl bg-gold/15 border border-gold/40 flex items-center justify-center shrink-0">
          <Trophy className="text-gold" size={18} />
        </div>
        <p className="text-sm text-foreground">
          <span className="font-pixel text-[10px] text-cyan-glow">OBS:</span> O torneio segue o formato competitivo oficial. Monte seu melhor time, ajuste sua estratégia e prove que você é o treinador mais forte da temporada!
        </p>
      </div>
    </section>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="soul-card rounded-2xl p-5 text-center">
      <Icon className="mx-auto text-cyan-glow mb-2.5" size={22} />
      <p className="font-pixel text-[9px] uppercase text-muted-foreground">{label}</p>
      <p className="text-base font-bold text-foreground mt-1.5">{value}</p>
    </div>
  );
}

function GroupsView({
  groups,
  byId,
}: {
  groups: NationsGroup[];
  byId: Map<string, Player>;
}) {
  if (!groups.length) {
    return (
      <p className="text-center text-muted-foreground text-sm">
        Nenhum grupo configurado. Acesse o painel admin.
      </p>
    );
  }
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {groups.map((g) => (
        <GroupCard key={g.id} group={g} byId={byId} />
      ))}
    </div>
  );
}

function GroupCard({ group, byId }: { group: NationsGroup; byId: Map<string, Player> }) {
  const nl = useStore().nations;
  const standings = computeStandings(group, nl.winPoints, nl.lossPoints);
  const playerLabel = (id: string | null | undefined) => {
    if (!id) return "—";
    const p = byId.get(id);
    return p?.name ?? "—";
  };
  return (
    <div className="soul-panel rounded-2xl p-5 sm:p-6 space-y-4">
      <h3 className="text-xl font-bold text-cyan-glow text-glow-cyan">{group.name}</h3>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-muted-foreground border-b border-border/40">
              <th className="text-left font-pixel text-[10px] py-1.5 pr-2">#</th>
              <th className="text-left font-pixel text-[10px] py-1.5 pr-2">Jogador</th>
              <th className="text-center font-pixel text-[10px] py-1.5 px-1">J</th>
              <th className="text-center font-pixel text-[10px] py-1.5 px-1">V</th>
              <th className="text-center font-pixel text-[10px] py-1.5 px-1">D</th>
              <th className="text-center font-pixel text-[10px] py-1.5 pl-1">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((s, i) => {
              const p = s.playerId ? byId.get(s.playerId) : null;
              return (
                <tr
                  key={s.playerId ?? i}
                  className={`border-b border-border/20 ${
                    i === 0
                      ? "text-win"
                      : i === 1
                        ? "text-cyan-glow"
                        : "text-foreground"
                  }`}
                >
                  <td className="py-1.5 pr-2 font-pixel text-[10px]">{i + 1}</td>
                  <td className="py-1.5 pr-2 truncate">
                    {p ? (
                      <span className="inline-flex items-center gap-2">
                        <img
                          src={store.avatar(p)}
                          alt=""
                          className="h-5 w-5 rounded-sm"
                          style={{ imageRendering: "pixelated" }}
                        />
                        <span className="font-pixel text-[10px]">{p.name}</span>
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="text-center">{s.played}</td>
                  <td className="text-center text-win">{s.wins}</td>
                  <td className="text-center text-loss">{s.losses}</td>
                  <td className="text-center font-pixel text-cyan-glow">{s.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Matches */}
      <div className="space-y-1">
        <p className="font-pixel text-[10px] text-cyan-glow mt-2">Partidas</p>
        {group.matches.map((m) => (
          <MatchRow key={m.id} match={m} byId={byId} label={playerLabel} />
        ))}
      </div>
    </div>
  );
}

function MatchRow({
  match,
  byId,
  label,
}: {
  match: NationsMatch;
  byId: Map<string, Player>;
  label: (id: string | null | undefined) => string;
}) {
  const winner = resolveMatchWinner(match);
  const home = match.homeId ? byId.get(match.homeId) : null;
  const away = match.awayId ? byId.get(match.awayId) : null;
  const cls = (id: string | null | undefined) =>
    !winner || !id
      ? "text-foreground"
      : id === winner
        ? "text-win"
        : "text-loss";
  return (
    <div className="flex items-center gap-2 text-xs bg-background/40 rounded px-2 py-1.5">
      <span className={`flex-1 truncate ${cls(match.homeId)}`}>
        {home ? home.name : label(match.homeId)}
      </span>
      <span className="font-pixel text-[10px] text-muted-foreground tabular-nums">
        {match.homeScore ?? "-"} × {match.awayScore ?? "-"}
      </span>
      <span className={`flex-1 truncate text-right ${cls(match.awayId)}`}>
        {away ? away.name : label(match.awayId)}
      </span>
    </div>
  );
}

function KOView({ byId }: { byId: Map<string, Player> }) {
  const state = useStore();
  const ko = state.nations.ko;
  if (!ko.generated || ko.rounds.length === 0) {
    return (
      <p className="text-center text-muted-foreground text-sm">
        O mata-mata ainda não foi gerado. Ele será criado após a fase de grupos.
      </p>
    );
  }
  return (
    <div className="space-y-8">
      <div className="overflow-x-auto pb-4">
        <div
          className="grid gap-6 min-w-[800px]"
          style={{ gridTemplateColumns: `repeat(${ko.rounds.length + 1}, minmax(220px, 1fr))` }}
        >
          {ko.rounds.map((r) => (
            <KORoundCol key={r.id} round={r} byId={byId} />
          ))}
          <ChampionCol ko={ko} byId={byId} />
        </div>
      </div>
      {ko.thirdPlace && (
        <div className="max-w-md mx-auto soul-panel rounded-2xl border-gold/55 p-5">
          <h3 className="font-pixel text-[11px] text-gold mb-3 inline-flex items-center gap-2">
            <Medal size={16} /> Disputa de 3º Lugar
          </h3>
          <KOMatch match={ko.thirdPlace} byId={byId} />
        </div>
      )}
    </div>
  );
}

function KORoundCol({ round, byId }: { round: NationsKoRound; byId: Map<string, Player> }) {
  return (
    <div>
      <h3 className="font-pixel text-[10px] text-center text-cyan-glow mb-4">{round.name}</h3>
      <div className="flex flex-col h-full justify-around gap-4">
        {round.matches.map((m) => (
          <KOMatch key={m.id} match={m} byId={byId} />
        ))}
      </div>
    </div>
  );
}

function KOMatch({ match, byId }: { match: NationsMatch; byId: Map<string, Player> }) {
  const winner = resolveMatchWinner(match);
  const home = match.homeId ? byId.get(match.homeId) : null;
  const away = match.awayId ? byId.get(match.awayId) : null;
  const side = (p: Player | null | undefined, id: string | null | undefined, score?: number) => {
    const tint = !winner
      ? "text-foreground"
      : id === winner
        ? "bg-win/15 text-win border-l-2 border-win"
        : "bg-loss/12 text-loss border-l-2 border-loss";
    return (
      <div className={`px-3 py-2 text-xs font-pixel truncate flex items-center gap-2 ${tint}`}>
        {p && (
          <img
            src={store.avatar(p)}
            alt=""
            className="h-5 w-5 rounded-sm shrink-0"
            style={{ imageRendering: "pixelated" }}
          />
        )}
        <span className="truncate flex-1">{p?.name ?? "?"}</span>
        <span className="text-[10px] text-cyan-glow">{score ?? "-"}</span>
      </div>
    );
  };
  return (
    <div className="rounded-md border border-primary/40 bg-card/70 overflow-hidden box-glow">
      {side(home, match.homeId, match.homeScore)}
      <div className="h-px bg-border/40" />
      {side(away, match.awayId, match.awayScore)}
    </div>
  );
}

function ChampionCol({
  ko,
  byId,
}: {
  ko: { rounds: NationsKoRound[] };
  byId: Map<string, Player>;
}) {
  const finalRound = ko.rounds[ko.rounds.length - 1];
  const final = finalRound?.matches[0];
  const winnerId = final ? resolveMatchWinner(final) : null;
  const champ = winnerId ? byId.get(winnerId) : null;
  return (
    <div>
      <h3 className="font-pixel text-[10px] text-center text-cyan-glow mb-4">Campeão</h3>
      <div className="my-auto rounded-xl border-2 border-gold/65 bg-gradient-to-br from-gold/25 via-gold/10 to-card/70 p-4 text-center box-glow flex flex-col items-center justify-center min-h-[124px] gap-2">
        <Crown className="text-gold" />
        {champ ? (
          <>
            <img
              src={store.avatar(champ)}
              alt={champ.name}
              className="h-12 w-12 rounded-md pixel-border"
              style={{ imageRendering: "pixelated" }}
            />
            <span className="font-pixel text-[10px] text-gold">{champ.name}</span>
          </>
        ) : (
          <span className="font-pixel text-[10px] text-gold">?</span>
        )}
      </div>
    </div>
  );
}
