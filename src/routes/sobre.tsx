import { createFileRoute } from "@tanstack/react-router";
import { Heart, Sparkles, Hammer, Gamepad2, Star, Coins, Trophy, Shield, Calendar } from "lucide-react";
import { useStore } from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import { SkinAvatar } from "@/components/SkinAvatar";
import arena from "@/assets/arena.jpg.asset.json";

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

const skinUrl = (name: string) =>
  `https://mc-heads.net/avatar/${encodeURIComponent(name || "Steve")}/96`;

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
    { icon: Shield, label: "Ligas", desc: "Liga Pokémon e Monotype com chave eliminatória." },
    { icon: Calendar, label: "Eventos", desc: "Shiny boost, taxa de captura 2x e eventos temáticos." },
  ];

  return (
    <main>
      <HeroBackground image={arena.url} minHeight="min-h-[45vh]">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-20 text-center flex flex-col items-center justify-center min-h-[45vh]">
          <h1 className="font-pixel text-2xl sm:text-4xl text-primary text-glow animate-fade-up">
            {t.sobreTitle}
          </h1>
          <p
            className="mt-4 text-sm sm:text-base text-foreground/90 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            {t.sobreSubtitle}
          </p>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
        {/* Two-column: text left, feature cards right */}
        <section className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
          <article className="rounded-xl glass-strong p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 animate-fade-up">
            <img
              src={t.sobreCreatorAvatar}
              alt={t.sobreCreatorName}
              className="h-24 w-24 rounded-md pixel-border shrink-0"
              style={{ imageRendering: "pixelated" }}
              loading="lazy"
            />
            <div>
              <div className="inline-flex items-center gap-2 mb-3 rounded-md bg-primary/15 px-3 py-2">
                <Sparkles className="text-cyan-glow" size={16} />
                <span className="font-pixel text-[10px] text-cyan-glow">SOBRE O COBBLESOULS</span>
              </div>
              <h2 className="font-pixel text-sm sm:text-base text-primary text-glow mb-3">{t.sobreCreatorName}</h2>
              <p className="text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line">
                {t.sobreCreatorDescription}
              </p>
            </div>
          </article>

          <div className="grid sm:grid-cols-2 gap-3">
            {features.map((f, i) => (
              <article
                key={f.label}
                className="rounded-xl glass-strong p-4 hover-lift animate-fade-up"
                style={{ animationDelay: `${0.1 + i * 0.08}s` }}
              >
                <div className="rounded-md bg-primary/20 p-2 inline-flex mb-3">
                  <f.icon className="text-cyan-glow" size={20} />
                </div>
                <h3 className="font-pixel text-[11px] text-primary mb-1">✓ {f.label}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid sm:grid-cols-3 gap-4">
          {highlights.map((g, i) => (
            <article
              key={i}
              className="rounded-xl glass-strong p-5 hover-lift flex items-start gap-4 animate-fade-up"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className="rounded-md bg-primary/20 p-3"><g.icon className="text-cyan-glow" /></div>
              <p className="text-sm text-foreground leading-relaxed">{g.text}</p>
            </article>
          ))}
        </section>

        {/* Contribuições */}
        <section className="rounded-xl glass-strong p-6 space-y-5">
          <header className="flex items-center gap-3">
            <div className="rounded-md bg-primary/20 p-3"><Heart className="text-cyan-glow" /></div>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-primary text-glow">Contribuições</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Pessoas que ajudaram o servidor financeiramente — muito obrigado! ❤️
              </p>
            </div>
          </header>

          {contributors.length === 0 ? (
            <p className="text-sm text-muted-foreground italic text-center py-6">
              Seja o primeiro a contribuir com o projeto.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {contributors.map((c, i) => (
                <article
                  key={c.id}
                  className="rounded-lg glass p-4 hover-tilt flex flex-col items-center text-center animate-fade-up"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <img
                    src={c.avatar || skinUrl(c.name)}
                    alt={c.name}
                    className="h-16 w-16 rounded-md pixel-border mb-3"
                    style={{ imageRendering: "pixelated" }}
                    loading="lazy"
                  />
                  <p className="font-pixel text-[10px] text-cyan-glow truncate w-full">{c.name}</p>
                  {c.note && (
                    <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{c.note}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="rounded-xl glass-strong p-6 text-center">
          <Heart className="mx-auto text-primary mb-3" />
          <p className="font-pixel text-[11px] text-cyan-glow">{t.sobreFarewell}</p>
        </div>
      </div>
    </main>
  );
}

// silence unused import warning if store isn't referenced later
void store;
