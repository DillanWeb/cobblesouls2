import { Link } from "@tanstack/react-router";
import { Copy, Check, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import wordmark from "@/assets/cobblesouls-wordmark.png.asset.json";
import mascot from "@/assets/soul-mascot.webp.asset.json";

const navCol1 = [
  { to: "/", label: "Início" },
  { to: "/como-funciona", label: "Como Funciona" },
  { to: "/modpack", label: "Modpack" },
  { to: "/regras", label: "Regras" },
] as const;

const navCol2 = [
  { to: "/ranks", label: "Ranks" },
  { to: "/ligas", label: "Ligas Oficiais" },
  { to: "/nations", label: "Nations League" },
  { to: "/sobre", label: "Sobre Nós" },
] as const;

export function Footer() {
  const { settings } = useStore();
  const [copied, setCopied] = useState(false);
  const serverIp = settings.serverIp || "play.cobblesouls.com.br";

  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(serverIp);
      setCopied(true);
      toast.success("IP copiado!", { description: serverIp });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o IP");
    }
  };

  return (
    <footer className="relative mt-24 border-t border-primary/25 bg-surface-deep/90 backdrop-blur-xl">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-glow/70 to-transparent"
        aria-hidden
      />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <img
                src={mascot.url}
                alt="Mascote CobbleSouls"
                className="h-11 w-auto drop-shadow-[0_0_12px_rgba(0,190,255,0.65)] transition-transform group-hover:scale-105"
              />
              <img src={wordmark.url} alt="CobbleSouls" className="h-6 w-auto" />
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground max-w-sm">
              {settings.texts.homeHeroSubtitle}
            </p>
            <button
              onClick={copyIp}
              className="soul-btn-ghost inline-flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm"
            >
              <Sparkles size={15} className="text-cyan-glow" />
              <span className="font-mono text-cyan-glow font-semibold">{serverIp}</span>
              {copied ? (
                <Check size={15} className="text-win" />
              ) : (
                <Copy size={15} className="text-muted-foreground" />
              )}
            </button>
          </div>

          <div>
            <h3 className="font-pixel text-[10px] uppercase tracking-wider text-cyan-glow mb-4">
              Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navCol1.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-muted-foreground transition-colors hover:text-cyan-glow"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-pixel text-[10px] uppercase tracking-wider text-cyan-glow mb-4">
              Competitivo
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navCol2.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-muted-foreground transition-colors hover:text-cyan-glow"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-pixel text-[10px] uppercase tracking-wider text-cyan-glow">
              Comunidade
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Fique por dentro dos torneios, eventos, anúncios da temporada e tire dúvidas direto com a equipe.
            </p>
            <a
              href={settings.texts.homeDiscordUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 rounded-lg bg-discord px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 btn-glow"
            >
              <MessageCircle size={18} />
              Entrar no Discord
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p className="font-pixel text-[9px] text-muted-foreground">
            COBBLESOULS © {new Date().getFullYear()}
          </p>
          <p className="text-center sm:text-right">
            Não afiliado à Mojang AB ou The Pokémon Company.
          </p>
        </div>
      </div>
    </footer>
  );
}