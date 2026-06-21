import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Medal, Award } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { store, useStore } from "@/lib/store";

export const Route = createFileRoute("/ranks")({
  head: () => ({
    meta: [
      { title: "Ranks — CobbleSouls" },
      { name: "description", content: "Ranking de jogadores do CobbleSouls." },
    ],
  }),
  component: RanksPage,
});

function rowStyle(i: number) {
  if (i === 0) return "border-yellow-400/70 bg-gradient-to-r from-yellow-500/25 to-yellow-500/5";
  if (i === 1) return "border-slate-300/60 bg-gradient-to-r from-slate-400/20 to-slate-400/5";
  if (i === 2) return "border-amber-600/60 bg-gradient-to-r from-amber-700/25 to-amber-700/5";
  return "border-border/50 bg-card/60";
}

function RankIcon({ i }: { i: number }) {
  if (i === 0) return <Trophy className="text-yellow-400" />;
  if (i === 1) return <Medal className="text-slate-300" />;
  if (i === 2) return <Award className="text-amber-600" />;
  return <Award className="text-muted-foreground/60" size={20} />;
}

function RanksPage() {
  const state = useStore();
  const { settings } = state;
  const sorted = [...state.ranking].sort((a, b) => b.points - a.points).slice(0, settings.ranksCount);
  const max = sorted[0]?.points ?? 0;
  const min = sorted[sorted.length - 1]?.points ?? 0;
  const mid = (max + min) / 2;
  const pointsColor = (pts: number) => {
    if (max === min) return "text-cyan-glow";
    if (pts === max) return "text-emerald-400 text-glow";
    if (pts === min) return "text-red-400";
    return pts >= mid ? "text-emerald-300" : "text-red-300";
  };

  return (
    <PageShell title={settings.ranksTitle} subtitle={settings.ranksSubtitle}>
      <div className="max-w-3xl mx-auto space-y-3">
        {sorted.map((p, i) => (
          <div
            key={p.id}
            className={`flex items-center gap-4 rounded-md border-2 px-5 py-3 box-glow ${rowStyle(i)}`}
          >
            <span className={`font-pixel text-xl w-8 text-center ${i === 0 ? "text-yellow-300" : i === 1 ? "text-slate-200" : i === 2 ? "text-amber-500" : "text-muted-foreground"}`}>
              {i + 1}
            </span>
            <img
              src={store.avatar(p)}
              alt={p.name}
              className="h-10 w-10 rounded-sm pixel-border"
              style={{ imageRendering: "pixelated" }}
            />
            <span className="flex-1 font-pixel text-xs sm:text-sm text-foreground truncate">{p.name}</span>
            <span className={`font-pixel text-[10px] hidden sm:inline ${pointsColor(p.points)}`}>{p.points} pts</span>
            <RankIcon i={i} />
          </div>
        ))}
      </div>
    </PageShell>
  );
}
