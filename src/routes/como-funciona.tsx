import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Calendar, Swords, Crown, Heart, Sparkles, Target, Gift, Trophy, Zap } from "lucide-react";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/como-funciona")({
  head: () => ({
    meta: [
      { title: "Como Funciona — CobbleSouls" },
      { name: "description", content: "Entenda como funciona o CobbleSouls: pontos, eventos, sistema competitivo e premiação." },
      { property: "og:title", content: "Como Funciona — CobbleSouls" },
      { property: "og:description", content: "Pontos, eventos, sistema competitivo e premiação final." },
    ],
  }),
  component: ComoFuncionaPage,
});

const sections = [
  {
    icon: BookOpen,
    title: "Formas de Ganhar Pontos",
    items: [
      "Completar a Pokédex",
      "Capturar Pokémon",
      "Capturar Shinys",
      "Participar de torneios",
      "Eventos e desafios do servidor",
      "Atividades especiais da temporada",
    ],
  },
  {
    icon: Calendar,
    title: "Eventos Especiais",
    items: [
      "Shiny Boost",
      "Taxa de Captura 2x",
      "Itens Raros",
      "Poções de XP",
      "Spawn de Pokémon Raros",
      "Eventos Temáticos",
    ],
  },
  {
    icon: Swords,
    title: "Sistema Competitivo",
    items: [
      "Torneios concedem pontos",
      "Ranking geral acumulativo",
      "Troféus exclusivos para campeões",
      "Histórico de campeões registrado dentro do jogo",
    ],
  },
  {
    icon: Crown,
    title: "Premiação Final",
    items: [
      "Ao final da temporada, o jogador com mais pontos será coroado Campeão da Temporada.",
      "Premiação: R$ 50,00 paga diretamente do meu bolso. (Não sou rico não 😅)",
    ],
  },
];

function ComoFuncionaPage() {
  return (
    <PageShell title="Como Funciona o CobbleSouls" subtitle="Progressão, torneios e competição saudável.">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow flex items-start gap-4">
          <Sparkles className="text-cyan-glow shrink-0 mt-1" size={36} />
          <div>
            <h2 className="font-pixel text-xs text-cyan-glow mb-3">O QUE É O COBBLESOULS?</h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              O CobbleSouls é um servidor focado em progressão, torneios e competição saudável.
              Durante a temporada, os jogadores acumulam pontos através de diversas atividades,
              disputam eventos e competem para alcançar o topo do ranking geral.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {sections.map((s) => (
            <article key={s.title} className="rounded-xl border border-border/60 bg-card/70 p-6 box-glow">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-md bg-primary/20 p-3"><s.icon className="text-cyan-glow" size={22} /></div>
                <h3 className="font-pixel text-[11px] leading-snug text-primary">{s.title}</h3>
              </div>
              <ul className="space-y-2">
                {s.items.map((it, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex gap-2">
                    <span className="text-cyan-glow">▸</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Info icon={Calendar} label="LANÇAMENTO" value="30 DE JUNHO" />
          <Info icon={Zap} label="HORÁRIO" value="EM BREVE" />
          <Info icon={Trophy} label="COBBLESOULS" value="Sua jornada começa aqui." />
        </div>

        <div className="rounded-xl border border-border/60 bg-card/70 p-6 text-center box-glow">
          <Heart className="mx-auto text-primary mb-3" />
          <p className="text-sm text-muted-foreground">
            Agradeço de coração a todos que decidiram participar e acreditar nesse projeto.
          </p>
          <p className="mt-2 font-pixel text-[11px] text-cyan-glow">Nos vemos no CobbleSouls! ⚡❤️</p>
        </div>
      </div>
    </PageShell>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="rounded-md border border-primary/40 bg-card/60 px-4 py-3 flex items-center gap-3 box-glow">
      <Icon className="text-cyan-glow shrink-0" />
      <div>
        <div className="font-pixel text-[9px] text-muted-foreground">{label}</div>
        <div className="font-pixel text-[11px] text-primary text-glow">{value}</div>
      </div>
    </div>
  );
}

// silence
void Gift;
void Target;
