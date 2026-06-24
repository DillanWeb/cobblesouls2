import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Check, MessageCircle, Sparkles, Trophy, Scroll, Info, Heart, Bell, Play } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import coliseum from "@/assets/coliseum.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CobbleSouls — Servidor Pokémon Minecraft" },
      { name: "description", content: "Servidor brasileiro de Cobblemon. Ligas, ranks e modpack pronto pra jogar." },
      { property: "og:title", content: "CobbleSouls" },
      { property: "og:description", content: "Servidor brasileiro de Cobblemon com ligas e ranks." },
    ],
  }),
  component: Home,
});

function Home() {
  const [copied, setCopied] = useState(false);
  const { settings } = useStore();
  const t = settings.texts;
  const serverIp = settings.serverIp || "play.cobblesouls.com.br";
  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(serverIp);
      setCopied(true);
      toast.success("IP copiado!", { description: serverIp });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const cards = [
    { to: "/como-funciona", icon: Info, title: t.homeCardComoFuncionaTitle, desc: t.homeCardComoFuncionaDesc },
    { to: "/sobre", icon: Heart, title: t.homeCardSobreTitle, desc: t.homeCardSobreDesc },
    { to: "/modpack", icon: Sparkles, title: t.homeCardModpackTitle, desc: t.homeCardModpackDesc },
    { to: "/regras", icon: Scroll, title: t.homeCardRegrasTitle, desc: t.homeCardRegrasDesc },
    { to: "/ranks", icon: Trophy, title: t.homeCardRanksTitle, desc: t.homeCardRanksDesc },
    { to: "/ligas", icon: Trophy, title: t.homeCardLigasTitle, desc: t.homeCardLigasDesc },
  ] as const;

  return (
    <main>
      <HeroBackground image={coliseum.url} minHeight="min-h-[90vh]">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 text-center flex flex-col items-center justify-center min-h-[90vh]">
          <img
            src={settings.logoUrl}
            alt="CobbleSouls"
            className="mx-auto h-40 w-40 sm:h-52 sm:w-52 rounded-full animate-float animate-pulse-glow animate-fade-in-slow"
          />
          <h1
            className="mt-8 font-pixel text-3xl sm:text-5xl text-primary text-glow animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            {t.homeHeroTitle}
          </h1>
          <p
            className="mt-5 text-base sm:text-lg text-foreground/90 max-w-2xl mx-auto whitespace-pre-line animate-fade-up"
            style={{ animationDelay: "0.35s" }}
          >
            {t.homeHeroSubtitle}
          </p>

          <div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up"
            style={{ animationDelay: "0.55s" }}
          >
            <button
              onClick={copyIp}
              className="group inline-flex items-center gap-3 rounded-md glass-strong px-6 py-4 btn-glow"
            >
              <Play size={18} className="text-cyan-glow" />
              <span className="font-pixel text-[10px] text-muted-foreground">{"\n"}</span>
              <span className="font-mono text-base sm:text-lg text-cyan-glow text-glow">{serverIp}</span>
              {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} className="text-primary group-hover:scale-110 transition-transform" />}
            </button>
            <a
              href={t.homeDiscordUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 rounded-md bg-[#5865F2] px-6 py-4 text-white font-pixel text-[11px] hover:bg-[#4752c4] transition-colors btn-glow"
            >
              <MessageCircle size={20} /> Entrar no Discord
            </a>
          </div>
        </div>
      </HeroBackground>

      {t.newsEnabled && t.newsBody && (
        <section className="mx-auto max-w-5xl px-4 -mt-10 relative z-10">
          <div className="rounded-xl glass-strong p-5 flex items-start gap-4 animate-fade-up">
            <div className="rounded-md bg-primary/20 p-3 shrink-0"><Bell className="text-cyan-glow" size={22} /></div>
            <div>
              <h2 className="font-pixel text-[11px] text-cyan-glow mb-2">{t.newsTitle}</h2>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{t.newsBody}</p>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-20">
        <h2 className="font-pixel text-xl text-center text-primary text-glow mb-12">{t.homeExploreTitle}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((c, i) => (
            <Link
              key={c.to}
              to={c.to}
              className="group rounded-lg glass-strong p-6 hover-lift animate-fade-up"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <c.icon className="text-cyan-glow mb-4 group-hover:scale-110 transition-transform" size={32} />
              <h3 className="font-pixel text-xs text-primary mb-2">{c.title}</h3>
              <p className="text-sm text-muted-foreground">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
