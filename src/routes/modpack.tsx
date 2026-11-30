import { createFileRoute } from "@tanstack/react-router";
import { Download, FolderOpen, ExternalLink, CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import { Reveal } from "@/components/Reveal";
import building from "@/assets/building.jpg.asset.json";

export const Route = createFileRoute("/modpack")({
  head: () => ({
    meta: [
      { title: "Modpack — CobbleSouls" },
      { name: "description", content: "Baixe o modpack do CobbleSouls para Minecraft Original ou Pirata." },
      { property: "og:title", content: "Modpack Oficial — CobbleSouls" },
      { property: "og:description", content: "Instale o modpack do CobbleSouls para Minecraft Original (Modrinth) ou Pirata." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: building.url },
      { name: "twitter:image", content: building.url },
    ],
  }),
  component: ModpackPage,
});

function ModpackPage() {
  const { settings } = useStore();
  const t = settings.texts;

  const perks = [
    "Instalação simples",
    "Atualizações automáticas",
    "Compatível com Cobblemon",
  ];

  return (
    <main>
      <HeroBackground image={building.url} minHeight="min-h-[52vh]">
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center flex flex-col items-center justify-center min-h-[calc(52vh-4.5rem)]">
          <div className="soul-pill mb-4 animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-cap-red shadow-[0_0_8px_var(--cap-red)]" />
            <span className="font-pixel text-[9px] uppercase tracking-wider text-cyan-glow">Instalação Oficial</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-glow animate-fade-up">
            Baixe o Modpack Oficial
          </h1>
          <p
            className="mt-4 text-sm sm:text-base text-foreground/85 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            {t.modpackSubtitle}
          </p>
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-3 animate-fade-up"
            style={{ animationDelay: "0.28s" }}
          >
            {perks.map((p) => (
              <span
                key={p}
                className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-xs font-medium text-foreground"
              >
                <CheckCircle2 size={14} className="text-cyan-glow" /> {p}
              </span>
            ))}
          </div>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="grid lg:grid-cols-2 gap-7">
          <Reveal>
            <article className="soul-card soul-hud-frame h-full rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3.5">
                    <div className="rounded-xl bg-primary/20 border border-cyan-glow/35 p-3">
                      <Download className="text-cyan-glow" size={22} />
                    </div>
                    <div>
                      <span className="font-pixel text-[8px] uppercase text-cyan-glow">Recomendado</span>
                      <h2 className="text-2xl font-bold text-foreground">Minecraft Original</h2>
                    </div>
                  </div>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground mb-6 whitespace-pre-line leading-relaxed">
                  {t.modpackOriginalDescription}
                </p>
                <ol className="space-y-3 mb-8">
                  {[
                    "Instale o Launcher Modrinth no seu PC",
                    "Clique no botão abaixo para abrir o Google Drive",
                    "Faça o download do arquivo do ModPack",
                    "Importe o arquivo no Launcher Modrinth",
                    "Selecione o perfil CobbleSouls e clique em Play",
                  ].map((s, i) => (
                    <li key={i} className="flex items-start gap-3 rounded-xl bg-background/45 border border-border/40 px-4 py-3">
                      <span className="font-pixel text-[10px] text-cyan-glow shrink-0 mt-0.5">0{i + 1}</span>
                      <span className="text-sm text-foreground/90">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={t.modpackOriginalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="soul-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-xs font-bold uppercase tracking-wider"
                >
                  Baixar Modpack Original <ExternalLink size={14} />
                </a>
                <a
                  href={t.modrinthUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="soul-btn-ghost inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-xs font-bold uppercase tracking-wider"
                >
                  Launcher Modrinth <ExternalLink size={14} />
                </a>
              </div>
            </article>
          </Reveal>

          <Reveal delay={90}>
            <article className="soul-card h-full rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3.5 mb-5">
                  <div className="rounded-xl bg-accent/25 border border-primary/35 p-3">
                    <FolderOpen className="text-cyan-glow" size={22} />
                  </div>
                  <div>
                    <span className="font-pixel text-[8px] uppercase text-muted-foreground">Instalação Manual</span>
                    <h2 className="text-2xl font-bold text-foreground">Minecraft Pirata</h2>
                  </div>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground mb-6 whitespace-pre-line leading-relaxed">
                  {t.modpackPirataDescription}
                </p>
                <ol className="space-y-3 mb-8">
                  {[
                    "Baixe o arquivo no botão abaixo",
                    "Extraia o conteúdo com WinRAR ou 7-Zip",
                    "Abra %appdata%/.minecraft no seu PC",
                    "Arraste TODAS as pastas extraídas para dentro do .minecraft",
                    "Abra seu launcher e selecione o perfil CobbleSouls",
                  ].map((s, i) => (
                    <li key={i} className="flex items-start gap-3 rounded-xl bg-background/45 border border-border/40 px-4 py-3">
                      <span className="font-pixel text-[10px] text-cyan-glow shrink-0 mt-0.5">0{i + 1}</span>
                      <span className="text-sm text-foreground/90">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <a
                  href={t.modpackPirataUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="soul-btn-ghost inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-xs font-bold uppercase tracking-wider"
                >
                  Baixar Modpack Pirata <ExternalLink size={14} />
                </a>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
