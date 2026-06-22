import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Calendar, Swords, Crown, Heart, Sparkles, Trophy, Zap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/como-funciona")({
  head: () => ({
    meta: [
      { title: "Como Funciona — CobbleSouls" },
      { name: "description", content: "Entenda como funciona o CobbleSouls: pontos, eventos, sistema competitivo e premiação." },
      { property: "og:title", content: "Como Funciona — CobbleSouls" },
      { property: "og:description", content: "Pontos, eventos, sistema competitivo e premiação final." },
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
    <PageShell title={t.comoFuncionaTitle} subtitle={t.comoFuncionaSubtitle}>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow flex items-start gap-4">
          <Sparkles className="text-cyan-glow shrink-0 mt-1" size={36} />
          <div>
            <h2 className="font-pixel text-xs text-cyan-glow mb-3">{t.comoFuncionaIntroTitle}</h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
              {t.comoFuncionaIntroBody}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {sections.map((s) => (
            <article key={s.title} className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-md bg-primary/20 p-3"><s.icon className="text-cyan-glow" size={22} /></div>
                <h3 className="font-pixel text-[11px] leading-snug text-primary">{s.title}</h3>
              </div>
              <ul className="space-y-2">
                {s.items.map((it, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex gap-2">
                    <span className="text-cyan-glow">▸</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <InfoBadge icon={Calendar} label="LANÇAMENTO" value={t.comoFuncionaLaunchDate} />
          <InfoBadge icon={Zap} label="HORÁRIO" value={t.comoFuncionaLaunchTime} />
          <InfoBadge icon={Trophy} label="COBBLESOULS" value={t.comoFuncionaLaunchTagline} />
        </div>

        <div className="rounded-xl border border-border/60 bg-card/70 p-6 text-center box-glow">
          <Heart className="mx-auto text-primary mb-3" />
          <p className="text-sm text-muted-foreground whitespace-pre-line">{t.comoFuncionaThanks}</p>
          <p className="mt-2 font-pixel text-[11px] text-cyan-glow">{t.comoFuncionaFarewell}</p>
        </div>
      </div>
    </PageShell>
  );
}

function InfoBadge({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="rounded-md border border-primary/40 bg-card/60 px-4 py-3 flex items-center gap-3 box-glow">
      <Icon className="text-cyan-glow shrink-0" />
      <div>
        <div className="font-pixel text-[9px] text-muted-foreground">{label}</div>
        <div className="font-pixel text-[11px] text-primary text-glow">{value}</div>
      </div>
    </div>
  );
}
