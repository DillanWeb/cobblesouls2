import { createFileRoute } from "@tanstack/react-router";
import { Shield, Users, Package, Swords, Heart, ClipboardList, AlertTriangle } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/regras")({
  head: () => ({
    meta: [
      { title: "Regras — CobbleSouls" },
      { name: "description", content: "Regras básicas do servidor CobbleSouls." },
      { property: "og:title", content: "Regras — CobbleSouls" },
      { property: "og:description", content: "Conduta e regras oficiais do servidor CobbleSouls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
    <PageShell eyebrow="Código de Conduta" title="Regras do Servidor" subtitle="Convivência justa e competitiva para todos os treinadores.">
      <div className="max-w-5xl mx-auto space-y-8">
        <Reveal>
          <div className="soul-panel rounded-2xl border-cap-red/40 p-6 sm:p-7 flex flex-col sm:flex-row items-start gap-4">
            <div className="rounded-xl bg-cap-red/15 border border-cap-red/40 p-3 shrink-0">
              <AlertTriangle className="text-cap-red" size={24} />
            </div>
            <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
              {t.regrasIntro}
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="rounded-xl glass px-6 py-4 text-center">
            <p className="font-pixel text-[10px] sm:text-xs text-cyan-glow text-glow-cyan whitespace-pre-line leading-relaxed">
              {t.regrasBanner}
            </p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-5">
          {basicas.map((r, i) => (
            <Reveal key={r.n} delay={i * 70}>
              <article className="soul-card h-full rounded-2xl p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="rounded-xl bg-primary/20 border border-cyan-glow/30 p-3">
                    <r.icon className="text-cyan-glow" size={22} />
                  </div>
                  <span className="font-pixel text-sm text-cyan-glow/75">0{r.n}</span>
                </div>
                <h2 className="text-lg font-bold text-foreground mb-3">{r.title}</h2>
                <div className="h-px bg-gradient-to-r from-cyan-glow/50 to-transparent mb-4" />
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{r.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="soul-panel soul-hud-frame rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row items-start gap-4">
            <div className="rounded-xl bg-primary/20 border border-cyan-glow/35 p-3 shrink-0">
              <Swords className="text-cyan-glow" size={26} />
            </div>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line">
              {t.regrasTone}
            </p>
          </div>
        </Reveal>

        <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap font-pixel text-[10px] text-muted-foreground pt-2">
          <Heart className="text-cap-red" size={16} />
          <span className="whitespace-pre-line text-center">{t.regrasFooter}</span>
          <ClipboardList className="text-cyan-glow" size={16} />
        </div>
      </div>
    </PageShell>
  );
}
