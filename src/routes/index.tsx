import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Check, MessageCircle, Sparkles, Trophy, Scroll, Info, Heart } from "lucide-react";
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
    { to: "/como-funciona", icon: Info, title: "Como Funciona", desc: "Entenda a temporada, pontos e prêmios." },
    { to: "/sobre", icon: Heart, title: "Sobre Nós", desc: "Nossa missão e objetivo com a comunidade." },
    { to: "/modpack", icon: Sparkles, title: "Modpack", desc: "Original Modrinth ou pirata via pasta." },
    { to: "/regras", icon: Scroll, title: "Regras", desc: "Conduta, cheats, construção e mais." },
    { to: "/ranks", icon: Trophy, title: "Ranks", desc: "Pontos acumulados por jogador" },
    { to: "/ligas", icon: Trophy, title: "Ligas", desc: "LIGA POKEMON E LIGA MONOTYPE" },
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
          <h1 className="mt-8 font-pixel text-3xl sm:text-5xl text-primary text-glow">CobbleSouls</h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            O servidor brasileiro de Cobblemon onde treinadores forjam suas almas em batalhas épicas.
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
              href="https://discord.gg/QDMGHhsrSw"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 rounded-md bg-[#5865F2] px-6 py-4 text-white font-pixel text-[11px] hover:bg-[#4752c4] transition-colors box-glow"
            >
              <MessageCircle size={20} /> Entrar no Discord
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-pixel text-xl text-center text-primary text-glow mb-12">Explore o mundo</h2>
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
