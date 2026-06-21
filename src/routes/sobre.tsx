import { createFileRoute } from "@tanstack/react-router";
import { Heart, Star, Sparkles, Hammer, Gamepad2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre Nós — CobbleSouls" },
      { name: "description", content: "Projeto criado por DiZin para a comunidade CobbleSouls." },
      { property: "og:title", content: "Sobre Nós — CobbleSouls" },
      { property: "og:description", content: "Conheça quem criou o CobbleSouls." },
    ],
  }),
  component: SobrePage,
});

const highlights = [
  { icon: Hammer, t: "Feito por DiZin com foco em competição, eventos e diversão." },
  { icon: Gamepad2, t: "Um projeto criado para unir Pokémon e Minecraft em uma temporada marcante." },
  { icon: Star, t: "Cada detalhe foi pensado para entregar uma experiência única para a comunidade." },
];

function SobrePage() {
  return (
    <PageShell title="Sobre Nós" subtitle="Conheça quem criou o CobbleSouls.">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img
            src="https://mc-heads.net/avatar/DiZinGrZ/128"
            alt="Cabeça da skin de DiZinGrZ"
            className="h-24 w-24 rounded-md pixel-border shrink-0"
            style={{ imageRendering: "pixelated" }}
            loading="lazy"
          />
          <div>
            <div className="inline-flex items-center gap-2 mb-3 rounded-md bg-primary/15 px-3 py-2">
              <Sparkles className="text-cyan-glow" size={16} />
              <span className="font-pixel text-[10px] text-cyan-glow">CRIADOR</span>
            </div>
            <h2 className="font-pixel text-sm sm:text-base text-primary text-glow mb-3">DiZin</h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              O CobbleSouls foi feito por <span className="text-foreground">DiZin</span>, pensado para trazer uma experiência competitiva divertida,
              organizada e cheia de personalidade para a comunidade. A proposta é reunir eventos, ligas e disputas marcantes em um só lugar.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {highlights.map((g, i) => (
            <article key={i} className="rounded-xl border border-border/60 bg-card/70 p-5 box-glow flex items-start gap-4">
              <div className="rounded-md bg-primary/20 p-3"><g.icon className="text-cyan-glow" /></div>
              <p className="text-sm text-foreground leading-relaxed">{g.t}</p>
            </article>
          ))}
        </div>

        <div className="rounded-xl border border-border/60 bg-card/70 p-6 text-center box-glow">
          <Heart className="mx-auto text-primary mb-3" />
          <p className="font-pixel text-[11px] text-cyan-glow">Nos vemos no CobbleSouls! ⚡❤️</p>
        </div>
      </div>
    </PageShell>
  );
}
