import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Copy,
  Check,
  MessageCircle,
  Play,
  Compass,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import {
  PresentationSection,
  UniverseSection,
  FeaturesSection,
  HighlightsSection,
  CommunitySection,
  StartStepsSection,
  FinalCtaSection,
} from "@/components/HomeSections";
import coliseum from "@/assets/coliseum.jpg.asset.json";
import emblem from "@/assets/cobblesouls-emblem.webp.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CobbleSouls — Servidor Brasileiro de Cobblemon" },
      {
        name: "description",
        content:
          "Entre no universo CobbleSouls: servidor brasileiro de Cobblemon com Pokédex, jogadores, conquistas e modpack oficial.",
      },
      { property: "og:title", content: "CobbleSouls — Servidor Brasileiro de Cobblemon" },
      {
        property: "og:description",
        content: "Minecraft + Pokémon + Comunidade. Pokédex, jogadores, conquistas e modpack oficial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: coliseum.url },
      { name: "twitter:image", content: coliseum.url },
    ],
  }),
  component: Home,
});

function Home() {
  const [copied, setCopied] = useState(false);
  const state = useStore();
  const t = state.settings.texts;
  const serverIp = state.settings.serverIp || "play.cobblesouls.com.br";

  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(serverIp);
      setCopied(true);
      toast.success("IP copiado!", { description: serverIp });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Não foi possível copiar o IP");
    }
  };

  return (
    <main>
      {/* HERO SECTION */}
      <HeroBackground image={coliseum.url} minHeight="min-h-[96vh]">
        <div className="relative mx-auto flex min-h-[calc(96vh-4.5rem)] max-w-6xl flex-col items-center justify-center px-4 py-12 text-center sm:py-16">
          <div className="soul-pill mb-5 animate-fade-up">
            <span className="h-2 w-2 rounded-full bg-cap-red shadow-[0_0_10px_var(--cap-red)]" />
            <span className="font-pixel text-[9px] uppercase tracking-widest text-cyan-glow">
              Universo Cobblemon · Temporada Oficial
            </span>
          </div>

          <img
            src={emblem.url}
            alt="CobbleSouls — Mascote Alma Azul"
            className="mx-auto w-full max-w-[330px] sm:max-w-[460px] lg:max-w-[520px] h-auto animate-float animate-pulse-glow select-none"
          />

          <h1
            className="mt-4 text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground text-glow animate-fade-up"
            style={{ animationDelay: "0.12s" }}
          >
            {t.homeHeroTitle}
          </h1>

          <p
            className="mt-4 max-w-2xl text-base sm:text-lg text-foreground/85 leading-relaxed whitespace-pre-line animate-fade-up"
            style={{ animationDelay: "0.24s" }}
          >
            {t.homeHeroSubtitle}
          </p>

          {/* Copyable Server IP bar */}
          <button
            onClick={copyIp}
            className="mt-7 group inline-flex items-center gap-3 rounded-xl glass-strong px-5 py-2.5 text-sm transition-all hover:border-cyan-glow/70 cursor-pointer animate-fade-up"
            style={{ animationDelay: "0.32s" }}
            title="Clique para copiar o IP do servidor"
          >
            <span className="font-pixel text-[9px] uppercase text-muted-foreground">IP</span>
            <span className="h-4 w-px bg-primary/35" />
            <span className="font-mono text-base sm:text-lg font-semibold text-cyan-glow text-glow-cyan">
              {serverIp}
            </span>
            {copied ? (
              <Check size={17} className="text-win" />
            ) : (
              <Copy size={16} className="text-primary transition-transform group-hover:scale-110" />
            )}
          </button>

          {/* 3 Main Action Buttons */}
          <div
            className="mt-7 flex w-full max-w-3xl flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3.5 animate-fade-up"
            style={{ animationDelay: "0.42s" }}
          >
            <button
              onClick={copyIp}
              className="soul-btn-primary w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2.5 rounded-xl px-7 py-4 text-sm font-bold uppercase tracking-wider cursor-pointer"
            >
              {copied ? <Check size={18} /> : <Play size={18} className="fill-current" />}
              <span>{copied ? "IP Copiado!" : "Jogar Agora"}</span>
            </button>

            <Link
              to="/como-funciona"
              className="soul-btn-ghost w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-4 text-sm font-bold uppercase tracking-wider"
            >
              <Compass size={18} className="text-cyan-glow" />
              <span>Conhecer o Servidor</span>
            </Link>

            <a
              href={t.homeDiscordUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2.5 rounded-xl bg-discord px-6 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground transition-all hover:brightness-110 btn-glow"
            >
              <MessageCircle size={18} />
              <span>Entrar no Discord</span>
            </a>
          </div>

          <a
            href="#apresentacao"
            className="mt-10 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-cyan-glow"
          >
            <span>Explorar o universo</span>
            <ChevronDown size={16} className="animate-bounce" />
          </a>
        </div>
      </HeroBackground>

      {/* 1. Apresentação do CobbleSouls */}
      <PresentationSection />

      {/* 2. Conheça o Universo do Servidor */}
      <UniverseSection />

      {/* 3. Principais Funcionalidades */}
      <FeaturesSection />

      {/* 4. Destaques e Novidades */}
      <HighlightsSection />

      {/* 5. Comunidade */}
      <CommunitySection />

      {/* 6. Como Começar a Jogar */}
      <StartStepsSection serverIp={serverIp} copied={copied} onCopyIp={copyIp} />

      {/* 7. Chamada Final */}
      <FinalCtaSection serverIp={serverIp} copied={copied} onCopyIp={copyIp} />
    </main>
  );
}
