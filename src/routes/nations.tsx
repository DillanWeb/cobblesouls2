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
      <HeroBackground image={arena.url} minHeight="min-h-[55vh]">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 text-center flex flex-col items-center justify-center min-h-[55vh]">
          <h1 className="font-pixel text-3xl sm:text-5xl text-primary text-glow animate-fade-up">
            {nl.name}
          </h1>
          <p
            className="mt-5 text-base sm:text-lg text-foreground/90 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            {nl.subtitle}
          </p>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex justify-center gap-2 mb-10 flex-wrap">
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
              className={`font-pixel text-[10px] px-6 py-3 rounded-md transition-all ${
                tab === t
                  ? "bg-primary text-primary-foreground btn-glow"
                  : "glass text-muted-foreground hover:text-primary"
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
      <div className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow">
        <h2 className="font-pixel text-sm text-cyan-glow text-glow mb-3 inline-flex items-center gap-2">
          <Trophy className="text-yellow-400" size={18} /> Sobre a competição
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          {nl.description}
        </p>
      </div>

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

      <div className="rounded-xl border border-cyan-glow/40 bg-card/70 p-5 box-glow">
        <h3 className="font-pixel text-[11px] text-cyan-glow mb-2 inline-flex items-center gap-2">
          <Swords size={16} /> Critério de Desempate
        </h3>
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
          {nl.tiebreakRule}
        </p>
      </div>

      <div className="rounded-xl border border-border/60 bg-card/70 p-5 box-glow">
        <h3 className="font-pixel text-[11px] text-cyan-glow mb-3">Formato</h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
          <li>• Fase de Grupos (round-robin)</li>
          {nl.includeRoundOf16 && <li>• Oitavas de Final</li>}
          <li>• Quartas de Final</li>
          <li>• Semifinais</li>
          {nl.includeThirdPlace && <li>• Disputa de 3º Lugar</li>}
          <li>• Grande Final</li>
        </ul>
      </div>

      <div className="rounded-xl border border-red-400/50 bg-red-500/10 p-4 flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-red-500/20 border border-red-400/50 flex items-center justify-center shrink-0">
          <Shield className="text-red-300" size={18} />
        </div>
        <p className="text-sm text-foreground">
          Em nenhum dos torneios será permitido o uso de itens de cura.
        </p>
      </div>

      <div className="rounded-xl border border-cyan-glow/50 bg-cyan-glow/5 p-4 flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-cyan-glow/20 border border-cyan-glow/50 flex items-center justify-center shrink-0">
          <Trophy className="text-yellow-400" size={18} />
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
    <div className="rounded-xl border border-border/60 bg-card/70 p-4 box-glow text-center">
      <Icon className="mx-auto text-cyan-glow mb-2" size={20} />
      <p className="font-pixel text-[10px] text-muted-foreground">{label}</p>
      <p className="font-pixel text-xs text-primary mt-1">{value}</p>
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
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 box-glow space-y-4">
      <h3 className="font-pixel text-sm text-primary text-glow">{group.name}</h3>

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
                      ? "text-emerald-300"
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
                  <td className="text-center text-emerald-300">{s.wins}</td>
                  <td className="text-center text-red-300">{s.losses}</td>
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
        ? "text-emerald-300"
        : "text-red-300";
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
        <div className="max-w-md mx-auto rounded-xl border border-yellow-400/60 bg-card/70 p-5 box-glow">
          <h3 className="font-pixel text-[11px] text-yellow-300 mb-3 inline-flex items-center gap-2">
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
        ? "bg-emerald-500/15 text-emerald-300 border-l-2 border-emerald-400"
        : "bg-red-500/10 text-red-300 border-l-2 border-red-400";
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
      <div className="my-auto rounded-lg border-2 border-yellow-400/60 bg-gradient-to-br from-yellow-500/30 to-yellow-500/5 p-4 text-center box-glow flex flex-col items-center justify-center min-h-[120px] gap-2">
        <Crown className="text-yellow-400" />
        {champ ? (
          <>
            <img
              src={store.avatar(champ)}
              alt={champ.name}
              className="h-12 w-12 rounded-sm"
              style={{ imageRendering: "pixelated" }}
            />
            <span className="font-pixel text-[10px] text-yellow-300">{champ.name}</span>
          </>
        ) : (
          <span className="font-pixel text-[10px] text-yellow-300">?</span>
        )}
      </div>
    </div>
  );
}
