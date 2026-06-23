import { createFileRoute } from "@tanstack/react-router";
import { Download, FolderOpen, ExternalLink, CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { HeroBackground } from "@/components/HeroBackground";
import building from "@/assets/building.jpg.asset.json";

export const Route = createFileRoute("/modpack")({
  head: () => ({
    meta: [
      { title: "Modpack — CobbleSouls" },
      { name: "description", content: "Baixe o modpack do CobbleSouls para Minecraft Original ou Pirata." },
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
      <HeroBackground image={building.url} minHeight="min-h-[50vh]">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-20 text-center flex flex-col items-center justify-center min-h-[50vh]">
          <h1 className="font-pixel text-2xl sm:text-4xl text-primary text-glow animate-fade-up">
            Baixe o Modpack Oficial
          </h1>
          <p
            className="mt-4 text-sm sm:text-base text-foreground/90 max-w-2xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            {t.modpackSubtitle}
          </p>
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-4 animate-fade-up"
            style={{ animationDelay: "0.4s" }}
          >
            {perks.map((p) => (
              <span
                key={p}
                className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-xs text-foreground"
              >
                <CheckCircle2 size={14} className="text-cyan-glow" /> {p}
              </span>
            ))}
          </div>
        </div>
      </HeroBackground>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          <article className="rounded-xl glass-strong p-8 hover-lift animate-fade-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-md bg-primary/20 p-3"><Download className="text-cyan-glow" /></div>
              <h2 className="font-pixel text-base text-primary">Minecraft Original</h2>
            </div>
            <p className="text-muted-foreground mb-6 whitespace-pre-line">
              {t.modpackOriginalDescription}
            </p>
            <ol className="space-y-3 mb-6">
              {[
                "Instale o Launcher Modrinth no seu PC",
                "Clique no botão abaixo para abrir o Google Drive",
                "Faça o download do arquivo do ModPack",
                "Importe o arquivo no Launcher Modrinth",
                "Selecione o perfil CobbleSouls e clique em Play",
              ].map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-pixel text-[10px] text-cyan-glow shrink-0 mt-1">0{i + 1}</span>
                  <span className="text-sm">{s}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <a
                href={t.modpackOriginalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-primary-foreground font-pixel text-[10px] hover:bg-cyan-glow transition-colors btn-glow"
              >
                Baixar Modpack Original <ExternalLink size={14} />
              </a>
              <a
                href={t.modrinthUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md glass px-6 py-3 text-foreground font-pixel text-[10px] btn-glow"
              >
                Baixar Launcher Modrinth <ExternalLink size={14} />
              </a>
            </div>
          </article>

          <article className="rounded-xl glass-strong p-8 hover-lift animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-md bg-primary/20 p-3"><FolderOpen className="text-cyan-glow" /></div>
              <h2 className="font-pixel text-base text-primary">Minecraft Pirata</h2>
            </div>
            <p className="text-muted-foreground mb-6 whitespace-pre-line">
              {t.modpackPirataDescription}
            </p>
            <ol className="space-y-3 mb-6">
              {[
                "Baixe o arquivo no botão abaixo",
                "Extraia o conteúdo com WinRAR ou 7-Zip",
                "Abra %appdata%/.minecraft no seu PC",
                "Arraste TODAS as pastas extraídas para dentro do .minecraft",
                "Abra seu launcher e selecione o perfil CobbleSouls",
              ].map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-pixel text-[10px] text-cyan-glow shrink-0 mt-1">0{i + 1}</span>
                  <span className="text-sm">{s}</span>
                </li>
              ))}
            </ol>
            <a
              href={t.modpackPirataUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-accent-foreground font-pixel text-[10px] btn-glow"
            >
              Baixar Modpack Pirata <ExternalLink size={14} />
            </a>
          </article>
        </div>
      </div>
    </main>
  );
}
