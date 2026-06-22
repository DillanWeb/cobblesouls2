import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Check, MessageCircle, Sparkles, Trophy, Scroll, Info, Heart, Bell } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";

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
      <section className="gradient-hero relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24 text-center">
          <img
            src={settings.logoUrl}
            alt="CobbleSouls"
            className="mx-auto h-44 w-44 sm:h-56 sm:w-56 rounded-full animate-float animate-pulse-glow"
          />
          <h1 className="mt-8 font-pixel text-3xl sm:text-5xl text-primary text-glow">{t.homeHeroTitle}</h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto whitespace-pre-line">
            {t.homeHeroSubtitle}
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={copyIp}
              className="group inline-flex items-center gap-3 rounded-md bg-card px-6 py-4 box-glow hover:bg-secondary transition-colors"
            >
              <span className="font-pixel text-[10px] text-muted-foreground">IP</span>
              <span className="font-mono text-base sm:text-lg text-cyan-glow text-glow">{serverIp}</span>
              {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} className="text-primary group-hover:scale-110 transition-transform" />}
            </button>
            <a
              href={t.homeDiscordUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 rounded-md bg-[#5865F2] px-6 py-4 text-white font-pixel text-[11px] hover:bg-[#4752c4] transition-colors box-glow"
            >
              <MessageCircle size={20} /> Entrar no Discord
            </a>
          </div>
        </div>
      </section>

      {t.newsEnabled && t.newsBody && (
        <section className="mx-auto max-w-5xl px-4 -mt-6">
          <div className="rounded-xl border border-cyan-glow/50 bg-card/80 p-5 box-glow flex items-start gap-4">
            <div className="rounded-md bg-primary/20 p-3 shrink-0"><Bell className="text-cyan-glow" size={22} /></div>
            <div>
              <h2 className="font-pixel text-[11px] text-cyan-glow mb-2">{t.newsTitle}</h2>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{t.newsBody}</p>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-pixel text-xl text-center text-primary text-glow mb-12">{t.homeExploreTitle}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="group rounded-lg bg-card p-6 box-glow hover:-translate-y-1 transition-all"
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
