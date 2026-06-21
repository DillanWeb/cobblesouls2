import { createFileRoute } from "@tanstack/react-router";
import { Shield, Users, Package, Swords, Heart, Zap, ClipboardList } from "lucide-react";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/regras")({
  head: () => ({
    meta: [
      { title: "Regras — CobbleSouls" },
      { name: "description", content: "Regras básicas do servidor CobbleSouls." },
    ],
  }),
  component: RegrasPage,
});

const basicas = [
  {
    n: 1,
    title: "Não use Cheat / Não trapaceie",
    desc: "Qualquer tipo de vantagem indevida é proibida. Jogue limpo!",
    icon: Shield,
  },
  {
    n: 2,
    title: "Não estrague o jogo de outro jogador",
    desc: "Respeite os outros jogadores e não atrapalhe a diversão de ninguém.",
    icon: Users,
  },
  {
    n: 3,
    title: "Sem roubo",
    desc: "Não roube itens, Pokémon ou qualquer coisa que não seja sua.",
    icon: Package,
  },
];

function RegrasPage() {
  return (
    <PageShell title="Regras" subtitle="">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Intro */}
        <div className="rounded-xl border border-border/60 bg-card/70 p-6 flex items-start gap-4 box-glow">
          <div className="text-3xl shrink-0">🔴</div>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Não existe nenhuma regra excepcional que deve ser seguida.
            <br />
            No geral, tenham bom senso. Todos querem jogar para se divertir,
            tente não estragar isso.
          </p>
        </div>

        <div className="text-center">
          <p className="font-pixel text-[10px] sm:text-xs text-cyan-glow">
            ✦ PARA MANTER A ORDEM E O PROPÓSITO DE UM JOGO DIVERTIDO, ✦
            <br />TEMOS APENAS AS SEGUINTES <span className="text-primary">REGRAS BÁSICAS</span>:
          </p>
        </div>

        {/* 3 main rules */}
        <div className="grid md:grid-cols-3 gap-5">
          {basicas.map((r) => (
            <article key={r.n} className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow">
              <div className="flex items-start gap-3 mb-4">
                <div className="rounded-md bg-primary/20 p-3"><r.icon className="text-cyan-glow" /></div>
                <h2 className="font-pixel text-[11px] leading-relaxed text-primary">
                  {r.n}. {r.title}
                </h2>
              </div>
              <div className="h-px bg-primary/40 mb-4" />
              <p className="text-sm text-muted-foreground">{r.desc}</p>
            </article>
          ))}
        </div>

        {/* Tone */}
        <div className="rounded-xl border border-border/60 bg-card/70 p-6 flex items-start gap-4 box-glow">
          <Swords className="text-cyan-glow shrink-0" size={36} />
          <div>
            <p className="text-sm sm:text-base text-muted-foreground">
              Matar o amiguinho na casa dele uma ou duas vezes ainda tá na esportiva,
              mas explodir a casa do mano já é pesar demais a mão.
            </p>
            <p className="mt-3 font-pixel text-[10px] text-primary">
              ✦ BOM SENSO, RESPEITO E DIVERSÃO ACIMA DE TUDO! ✦
            </p>
          </div>
        </div>

        {/* Footer line */}
        <div className="flex items-center justify-center gap-4 sm:gap-8 flex-wrap font-pixel text-[10px] text-muted-foreground">
          <span className="flex items-center gap-2"><Heart className="text-primary" size={16} /> Vamos jogar, competir e nos divertir!</span>
          <span className="opacity-40">|</span>
          <span className="flex items-center gap-2"><ClipboardList className="text-cyan-glow" size={16} /> Seja um verdadeiro treinador! <Zap className="text-yellow-400" size={16} /></span>
        </div>
      </div>
    </PageShell>
  );
}
