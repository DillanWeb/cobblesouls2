import { createFileRoute } from "@tanstack/react-router";
import { Download, FolderOpen, ExternalLink } from "lucide-react";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/modpack")({
  head: () => ({
    meta: [
      { title: "Modpack — CobbleSouls" },
      { name: "description", content: "Baixe o modpack do CobbleSouls para Minecraft Original ou Pirata." },
    ],
  }),
  component: ModpackPage,
});

const ORIGINAL_URL = "https://drive.google.com/file/d/1J_jFWZNu7az_uZZ21-tVYbH2tp80yod2/view?usp=sharing";
const PIRATA_URL = "https://drive.google.com/file/d/1rvKK4TPonq8yb-aKOOq4_dV1dBwMxXMR/view?usp=sharing";

function ModpackPage() {
  return (
    <PageShell title="Modpack" subtitle="Escolha sua versão e prepare seu .minecraft para a aventura.">
      <div className="grid lg:grid-cols-2 gap-8">
        <article className="rounded-lg bg-card p-8 box-glow">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-md bg-primary/20 p-3"><Download className="text-cyan-glow" /></div>
            <h2 className="font-pixel text-base text-primary">Minecraft Original</h2>
          </div>
          <p className="text-muted-foreground mb-6">
            Baixe o modpack completo para Minecraft Original direto do Google Drive.
          </p>
          <ol className="space-y-3 mb-6">
            {[
              "Clique no botão abaixo para abrir o Google Drive",
              "Faça o download do arquivo",
              "Importe o modpack no seu launcher",
              "Selecione o perfil e clique em Play",
            ].map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-pixel text-[10px] text-cyan-glow shrink-0 mt-1">0{i + 1}</span>
                <span className="text-sm">{s}</span>
              </li>
            ))}
          </ol>
          <a
            href={ORIGINAL_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-primary-foreground font-pixel text-[10px] hover:bg-cyan-glow transition-colors"
          >
            Baixar Modpack Original <ExternalLink size={14} />
          </a>
        </article>

        <article className="rounded-lg bg-card p-8 box-glow">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-md bg-primary/20 p-3"><FolderOpen className="text-cyan-glow" /></div>
            <h2 className="font-pixel text-base text-primary">Minecraft Pirata</h2>
          </div>
          <p className="text-muted-foreground mb-6">
            Instalação manual. Basta arrastar todas as pastas para o seu <code className="font-mono text-cyan-glow">.minecraft</code>.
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
            href={PIRATA_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-accent-foreground font-pixel text-[10px] hover:opacity-90 transition-opacity"
          >
            Baixar Modpack Pirata <ExternalLink size={14} />
          </a>
        </article>
      </div>
    </PageShell>
  );
}
