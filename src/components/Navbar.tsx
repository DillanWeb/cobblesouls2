import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useStore } from "@/lib/store";

const links = [
  { to: "/", label: "Início" },
  { to: "/modpack", label: "Modpack" },
  { to: "/regras", label: "Regras" },
  { to: "/ranks", label: "Ranks" },
  { to: "/ligas", label: "Ligas" },
  { to: "/nations", label: "Nations" },
  { to: "/como-funciona", label: "Como Funciona" },
  { to: "/sobre", label: "Sobre Nós" },
] as const;


export function Navbar() {
  const [open, setOpen] = useState(false);
  const { settings } = useStore();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src={settings.logoUrl} alt="CobbleSouls" className="h-10 w-10 rounded-full ring-2 ring-primary/60" />
          <span className="font-pixel text-sm text-glow text-primary hidden sm:inline">CobbleSouls</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              activeProps={{ className: "bg-primary/20 text-primary text-glow" }}
              inactiveProps={{ className: "text-muted-foreground hover:text-primary" }}
              className="font-pixel text-[10px] px-3 py-2 rounded-md transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button className="md:hidden text-primary p-2" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-border/60 bg-background/95 px-4 py-3 flex flex-col gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              activeProps={{ className: "bg-primary/20 text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
              className="font-pixel text-[10px] px-4 py-3 rounded-md"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
