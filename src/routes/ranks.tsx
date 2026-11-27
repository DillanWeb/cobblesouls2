import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Medal, Award, Crown } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { store, useStore } from "@/lib/store";

export const Route = createFileRoute("/ranks")({
  head: () => ({
    meta: [
      { title: "Ranks — CobbleSouls" },
      { name: "description", content: "Ranking de jogadores do CobbleSouls." },
      { property: "og:title", content: "Ranking Oficial — CobbleSouls" },
      { property: "og:description", content: "Classificação dos melhores treinadores da temporada no CobbleSouls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RanksPage,
});

function rowStyle(i: number) {
  if (i === 0) return "border-gold/65 bg-gradient-to-r from-gold/20 via-gold/8 to-card/75";
  if (i === 1) return "border-silver/55 bg-gradient-to-r from-silver/15 via-silver/6 to-card/75";
  if (i === 2) return "border-bronze/60 bg-gradient-to-r from-bronze/18 via-bronze/6 to-card/75";
  return "border-border/45 bg-card/65 hover:border-cyan-glow/45";
}

function RankIcon({ i }: { i: number }) {
  if (i === 0) return <Crown className="text-gold shrink-0" size={22} />;
  if (i === 1) return <Medal className="text-silver shrink-0" size={21} />;
  if (i === 2) return <Award className="text-bronze shrink-0" size={21} />;
  return <Award className="text-muted-foreground/60" size={20} />;
}

function RanksPage() {
  const state = useStore();
  const { settings } = state;
  const sorted = [...state.ranking].sort((a, b) => b.points - a.points).slice(0, settings.ranksCount);
  const top3 = sorted.slice(0, 3);

  return (
    <PageShell eyebrow="Temporada Atual" title={settings.ranksTitle} subtitle={settings.ranksSubtitle}>
      <div className="max-w-4xl mx-auto space-y-8">
        {top3.length > 0 && (
          <Reveal>
            <div className="grid gap-4 sm:grid-cols-3">
              {top3.map((p, i) => (
                <article
                  key={p.id}
                  className={`soul-card rounded-2xl p-6 text-center flex flex-col items-center ${
                    i === 0
                      ? "border-gold/60 sm:order-2 sm:-translate-y-2"
                      : i === 1
                        ? "border-silver/50 sm:order-1"
                        : "border-bronze/55 sm:order-3"
                  }`}
                >
                  <div className="mb-3 flex items-center gap-2">
                    <RankIcon i={i} />
                    <span
                      className={`font-pixel text-xs ${
                        i === 0 ? "text-gold" : i === 1 ? "text-silver" : "text-bronze"
                      }`}
                    >
                      #{i + 1}
                    </span>
                  </div>
                  <img
                    src={store.avatar(p)}
                    alt={p.name}
                    className="h-16 w-16 rounded-lg pixel-border mb-4"
                    style={{ imageRendering: "pixelated" }}
                  />
                  <h2 className="text-lg font-bold text-foreground truncate w-full">{p.name}</h2>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/18 border border-cyan-glow/35 px-3 py-1 font-pixel text-[10px] text-cyan-glow">
                    <Trophy size={12} /> {p.points} pts
                  </span>
                </article>
              ))}
            </div>
          </Reveal>
        )}

        <div className="soul-panel rounded-2xl p-4 sm:p-6 space-y-2.5">
          {sorted.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Nenhum treinador cadastrado no ranking ainda.
            </p>
          ) : (
            sorted.map((p, i) => (
              <div
                key={p.id}
                className={`flex items-center gap-3.5 sm:gap-4 rounded-xl border px-4 sm:px-5 py-3.5 transition-all ${rowStyle(i)}`}
              >
                <span
                  className={`font-pixel text-sm sm:text-base w-8 text-center shrink-0 ${
                    i === 0
                      ? "text-gold"
                      : i === 1
                        ? "text-silver"
                        : i === 2
                          ? "text-bronze"
                          : "text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </span>
                <img
                  src={store.avatar(p)}
                  alt={p.name}
                  className="h-10 w-10 rounded-md pixel-border shrink-0"
                  style={{ imageRendering: "pixelated" }}
                />
                <span className="min-w-0 flex-1 text-sm sm:text-base font-bold text-foreground truncate">
                  {p.name}
                </span>
                <span className="font-pixel text-[10px] text-cyan-glow shrink-0">
                  {p.points} pts
                </span>
                <RankIcon i={i} />
              </div>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
}
