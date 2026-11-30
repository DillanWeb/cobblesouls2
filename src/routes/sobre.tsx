import { createFileRoute } from "@tanstack/react-router";
import { Heart, Sparkles, Hammer, Gamepad2, Star, Coins, Trophy, Shield, Calendar } from "lucide-react";
import { useStore } from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import { Reveal } from "@/components/Reveal";
import arena from "@/assets/arena.jpg.asset.json";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre Nós — CobbleSouls" },
      { name: "description", content: "Projeto criado por DiZin para a comunidade CobbleSouls." },
      { property: "og:title", content: "Sobre Nós — CobbleSouls" },
      { property: "og:description", content: "Conheça quem criou o CobbleSouls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: arena.url },
      { name: "twitter:image", content: arena.url },
    ],
  }),
  component: SobrePage,
});

const skinUrl = (name: string) =>
  `https://crafthead.net/helm/${encodeURIComponent(name || "Steve")}/96`;

function SobrePage() {
  const state = useStore();
  const { settings, contributors } = state;
  const t = settings.texts;
  const highlights = [
    { icon: Hammer, text: t.sobreHighlight1 },
    { icon: Gamepad2, text: t.sobreHighlight2 },
    { icon: Star, text: t.sobreHighlight3 },
  ];

  const features = [
    { icon: Coins, label: "Economia", desc: "Sistema próprio de moedas, lojas e recompensas." },
    { icon: Trophy, label: "Torneios", desc: "Disputas oficiais com premiação ao final da temporada." },
    { icon: Shield, label: "Comunidade", desc: "Uma jornada compartilhada entre treinadores." },
    { icon: Calendar, label: "Eventos", desc: "Shiny boost, taxa de captura 2x e eventos temáticos." },
  ];

  return (
    <main>
      <HeroBackground image={arena.url} minHeight="min-h-[48vh]">
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center flex flex-col items-center justify-center min-h-[calc(48vh-4.5rem)]">
          <div className="soul-pill mb-4 animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-cap-red shadow-[0_0_8px_var(--cap-red)]" />
            <span className="font-pixel text-[9px] uppercase tracking-wider text-cyan-glow">Nossa História</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-glow animate-fade-up">
            {t.sobreTitle}
          </h1>
          <p
            className="mt-4 text-sm sm:text-base text-foreground/85 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            {t.sobreSubtitle}
          </p>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
        {/* Two-column: text left, feature cards right */}
        <Reveal>
          <section className="grid lg:grid-cols-[1.25fr_1fr] gap-6">
            <article className="soul-panel soul-hud-frame rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <img
                src={t.sobreCreatorAvatar}
                alt={t.sobreCreatorName}
                className="h-24 w-24 rounded-xl pixel-border shrink-0"
                style={{ imageRendering: "pixelated" }}
                loading="lazy"
              />
              <div>
                <div className="inline-flex items-center gap-2 mb-3 rounded-lg bg-primary/18 border border-cyan-glow/30 px-3 py-1.5">
                  <Sparkles className="text-cyan-glow" size={15} />
                  <span className="font-pixel text-[9px] text-cyan-glow">CRIADOR DO PROJETO</span>
                </div>
                <h2 className="text-2xl font-bold text-foreground text-glow mb-3">{t.sobreCreatorName}</h2>
                <p className="text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line">
                  {t.sobreCreatorDescription}
                </p>
              </div>
            </article>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {features.map((f) => (
                <article key={f.label} className="soul-card rounded-2xl p-5">
                  <div className="rounded-xl bg-primary/20 border border-cyan-glow/30 p-2.5 inline-flex mb-3">
                    <f.icon className="text-cyan-glow" size={20} />
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-1">{f.label}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        <section className="grid sm:grid-cols-3 gap-4">
          {highlights.map((g, i) => (
            <Reveal key={i} delay={i * 70}>
              <article className="soul-card h-full rounded-2xl p-5 flex items-start gap-4">
                <div className="rounded-xl bg-primary/20 border border-cyan-glow/30 p-3 shrink-0">
                  <g.icon className="text-cyan-glow" size={20} />
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed">{g.text}</p>
              </article>
            </Reveal>
          ))}
        </section>

        {/* Contribuições */}
        <Reveal>
          <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <header className="flex items-center gap-3.5">
              <div className="rounded-xl bg-cap-red/15 border border-cap-red/40 p-3 shrink-0">
                <Heart className="text-cap-red" size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground text-glow">Contribuições</h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Pessoas que ajudaram o servidor financeiramente — muito obrigado!
                </p>
              </div>
            </header>

            {contributors.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-6">
                Seja o primeiro a contribuir com o projeto.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {contributors.map((c) => (
                  <article
                    key={c.id}
                    className="rounded-xl glass p-4 hover-tilt flex flex-col items-center text-center"
                  >
                    <img
                      src={c.avatar || skinUrl(c.name)}
                      alt={c.name}
                      className="h-16 w-16 rounded-lg pixel-border mb-3"
                      style={{ imageRendering: "pixelated" }}
                      loading="lazy"
                    />
                    <p className="text-sm font-bold text-cyan-glow truncate w-full">{c.name}</p>
                    {c.note && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.note}</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </Reveal>

        <div className="soul-panel rounded-2xl p-6 text-center">
          <Heart className="mx-auto text-cap-red mb-3" size={24} />
          <p className="font-pixel text-[11px] text-cyan-glow text-glow-cyan">{t.sobreFarewell}</p>
        </div>
      </div>
    </main>
  );
}


