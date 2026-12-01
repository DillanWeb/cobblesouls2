import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Play, Check, Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useAccountUser } from "@/lib/account/queries";
import { useStore } from "@/lib/store";
import mascot from "@/assets/soul-mascot.webp.asset.json";

const links = [
 {to:"/",label:"Início"},{to:"/pokedex",label:"Pokédex"},{to:"/jogadores",label:"Jogadores"},{to:"/conquistas",label:"Conquistas"},{to:"/eventos",label:"Eventos"},{to:"/guias",label:"Guias"},{to:"/galeria",label:"Galeria"},{to:"/server",label:"Servidor"},{to:"/suporte",label:"Suporte"},
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  const { settings } = useStore();
  const { data: user } = useAccountUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/";
  const serverIp = settings.serverIp || "play.cobblesouls.com.br";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(serverIp);
      setCopied(true);
      toast.success("IP copiado para jogar!", { description: serverIp });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o IP");
    }
  };

  const transparent = isHome && !scrolled && !open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        transparent
          ? "bg-gradient-to-b from-surface-deep/80 to-transparent border-b border-transparent"
          : "bg-surface-deep/88 backdrop-blur-xl border-b border-primary/25 shadow-[0_8px_32px_rgba(0,10,32,0.55)]"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          aria-label="CobbleSouls — Início"
          className="flex shrink-0 items-center group"
          onClick={() => setOpen(false)}
        >
          <img
            src={settings.logoUrl || mascot.url}
            alt="CobbleSouls"
            className="h-10 w-auto drop-shadow-[0_0_10px_rgba(0,190,255,0.65)] transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Navegação principal">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              activeProps={{
                className:
                  "bg-primary/18 text-cyan-glow border border-cyan-glow/40 shadow-[0_0_16px_rgba(0,190,255,0.22)]",
              }}
              inactiveProps={{
                className:
                  "text-foreground/80 border border-transparent hover:text-cyan-glow hover:bg-primary/10",
              }}
              className="rounded-lg px-3 py-2 text-xs font-semibold tracking-wide uppercase transition-all"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to={user ? "/conta" : "/login"}
            className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-cyan-glow hover:bg-primary/10"
          >
            {user ? "Minha conta" : "Entrar"}
          </Link>
          <button
            onClick={copyIp}
            className="soul-btn-primary hidden sm:inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
            title={`Copiar IP: ${serverIp}`}
          >
            {copied ? <Check size={14} /> : <Play size={14} className="fill-current" />}
            <span>{copied ? "IP Copiado!" : "Jogar Agora"}</span>
          </button>

          <button
            className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-primary/35 bg-card/70 text-cyan-glow transition-colors hover:bg-primary/20"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="xl:hidden border-t border-primary/25 bg-surface-deep/96 backdrop-blur-2xl px-4 pb-5 pt-3 shadow-2xl">
          <nav className="grid grid-cols-2 gap-1.5" aria-label="Menu mobile">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                activeOptions={{ exact: l.to === "/" }}
                activeProps={{
                  className: "bg-primary/22 text-cyan-glow border-cyan-glow/45",
                }}
                inactiveProps={{
                  className: "bg-card/55 text-foreground/85 border-border/40 hover:border-primary/40",
                }}
                className="rounded-lg border px-3.5 py-3 text-xs font-semibold uppercase tracking-wide transition-colors"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border/40 pt-4">
            <button
              onClick={copyIp}
              className="soul-btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? "IP Copiado!" : `Jogar: ${serverIp}`}</span>
            </button>
            <a
              href={settings.texts.homeDiscordUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-discord px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-primary-foreground"
            >
              <MessageCircle size={16} /> Entrar no Discord
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
