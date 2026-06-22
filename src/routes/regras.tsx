import { createFileRoute } from "@tanstack/react-router";
import { Shield, Users, Package, Swords, Heart, ClipboardList } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/regras")({
  head: () => ({
    meta: [
      { title: "Regras — CobbleSouls" },
      { name: "description", content: "Regras básicas do servidor CobbleSouls." },
    ],
  }),
  component: RegrasPage,
});

function RegrasPage() {
  const { settings } = useStore();
  const t = settings.texts;
  const basicas = [
    { n: 1, title: t.regrasRule1Title, desc: t.regrasRule1Desc, icon: Shield },
    { n: 2, title: t.regrasRule2Title, desc: t.regrasRule2Desc, icon: Users },
    { n: 3, title: t.regrasRule3Title, desc: t.regrasRule3Desc, icon: Package },
  ];

  return (
    <PageShell title="Regras" subtitle="">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="rounded-xl border border-border/60 bg-card/70 p-6 flex items-start gap-4 box-glow">
          <div className="text-3xl shrink-0">🔴</div>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
            {t.regrasIntro}
          </p>
        </div>

        <div className="text-center">
          <p className="font-pixel text-[10px] sm:text-xs text-cyan-glow whitespace-pre-line">
            {t.regrasBanner}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {basicas.map((r) => (
            <article key={r.n} className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow">
              <div className="flex items-start gap-3 mb-4">
                <div className="rounded-md bg-primary/20 p-3"><r.icon className="text-cyan-glow" /></div>
                <h2 className="font-pixel text-[11px] leading-relaxed text-primary">
                  {r.n}. {r.title}
                </h2>
              </div>
              <div className="h-px bg-primary/40 mb-4" />
              <p className="text-sm text-muted-foreground whitespace-pre-line">{r.desc}</p>
            </article>
          ))}
        </div>

        <div className="rounded-xl border border-border/60 bg-card/70 p-6 flex items-start gap-4 box-glow">
          <Swords className="text-cyan-glow shrink-0" size={36} />
          <div>
            <p className="text-sm sm:text-base text-muted-foreground whitespace-pre-line">
              {t.regrasTone}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 sm:gap-8 flex-wrap font-pixel text-[10px] text-muted-foreground">
          <Heart className="text-primary" size={16} />
          <span className="whitespace-pre-line text-center">{t.regrasFooter}</span>
          <ClipboardList className="text-cyan-glow" size={16} />
        </div>
      </div>
    </PageShell>
  );
}
