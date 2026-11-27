import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Calendar, Swords, Crown, Heart, Sparkles, Trophy, Zap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/como-funciona")({
  head: () => ({
    meta: [
      { title: "Como Funciona — CobbleSouls" },
      { name: "description", content: "Entenda como funciona o CobbleSouls: pontos, eventos, sistema competitivo e premiação." },
      { property: "og:title", content: "Como Funciona — CobbleSouls" },
      { property: "og:description", content: "Pontos, eventos, sistema competitivo e premiação final." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComoFuncionaPage,
});

const toLines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

function ComoFuncionaPage() {
  const { settings } = useStore();
  const t = settings.texts;

  const sections = [
    { icon: BookOpen, title: "Formas de Ganhar Pontos", items: toLines(t.comoFuncionaPontos) },
    { icon: Calendar, title: "Eventos Especiais", items: toLines(t.comoFuncionaEventos) },
    { icon: Swords, title: "Sistema Competitivo", items: toLines(t.comoFuncionaCompetitivo) },
    { icon: Crown, title: "Premiação Final", items: toLines(t.comoFuncionaPremiacao) },
  ];

  return (
    <PageShell eyebrow="Guia Oficial" title={t.comoFuncionaTitle} subtitle={t.comoFuncionaSubtitle}>
      <div className="max-w-6xl mx-auto space-y-8">
        <Reveal>
          <div className="soul-panel soul-hud-frame rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5">
            <div className="rounded-xl bg-primary/20 border border-cyan-glow/35 p-3.5 shrink-0">
              <Sparkles className="text-cyan-glow" size={30} />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-cyan-glow mb-3">{t.comoFuncionaIntroTitle}</h2>
              <p className="text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line">
                {t.comoFuncionaIntroBody}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {sections.map((s, idx) => (
            <Reveal key={s.title} delay={idx * 65}>
              <article className="soul-card h-full rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-xl bg-primary/20 border border-cyan-glow/30 p-2.5 shrink-0">
                    <s.icon className="text-cyan-glow" size={20} />
                  </div>
                  <h3 className="text-base font-bold leading-snug text-foreground">{s.title}</h3>
                </div>
                <ul className="space-y-2.5">
                  {s.items.map((it, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex gap-2 leading-relaxed">
                      <span className="text-cyan-glow shrink-0">▸</span>
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="grid sm:grid-cols-3 gap-4">
            <InfoBadge icon={Calendar} label="LANÇAMENTO" value={t.comoFuncionaLaunchDate} />
            <InfoBadge icon={Zap} label="HORÁRIO" value={t.comoFuncionaLaunchTime} />
            <InfoBadge icon={Trophy} label="COBBLESOULS" value={t.comoFuncionaLaunchTagline} />
          </div>
        </Reveal>

        <Reveal>
          <div className="soul-panel rounded-2xl p-8 text-center">
            <Heart className="mx-auto text-cap-red mb-3" size={26} />
            <p className="text-sm sm:text-base text-muted-foreground whitespace-pre-line max-w-2xl mx-auto">
              {t.comoFuncionaThanks}
            </p>
            <p className="mt-3 font-pixel text-[11px] text-cyan-glow text-glow-cyan">{t.comoFuncionaFarewell}</p>
          </div>
        </Reveal>
      </div>
    </PageShell>
  );
}

function InfoBadge({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="soul-card rounded-xl px-5 py-4 flex items-center gap-3.5">
      <div className="rounded-lg bg-primary/20 border border-cyan-glow/30 p-2.5 shrink-0">
        <Icon className="text-cyan-glow" size={20} />
      </div>
      <div className="min-w-0">
        <div className="font-pixel text-[8px] tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 text-base font-bold text-foreground truncate">{value}</div>
      </div>
    </div>
  );
}
