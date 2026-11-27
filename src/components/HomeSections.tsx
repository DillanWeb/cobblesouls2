import { Link } from "@tanstack/react-router";
import {
  Sparkles,
  Trophy,
  Scroll,
  Info,
  Heart,
  Bell,
  Swords,
  Globe2,
  Download,
  Copy,
  Check,
  MessageCircle,
  ArrowRight,
  Flame,
  Shield,
  Medal,
} from "lucide-react";
import { store, useStore } from "@/lib/store";
import { Reveal } from "@/components/Reveal";
import nightScene from "@/assets/cobblesouls-night-scene.webp.asset.json";
import mascot from "@/assets/soul-mascot.webp.asset.json";

const skinUrl = (name: string) =>
  `https://crafthead.net/helm/${encodeURIComponent(name || "Steve")}/80`;

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center mb-12" : "mb-8"}>
      <span className="font-pixel text-[10px] uppercase tracking-widest text-cyan-glow">
        {eyebrow}
      </span>
      <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight text-foreground text-glow">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* 1. Apresentação do CobbleSouls */
export function PresentationSection() {
  const { settings } = useStore();
  const t = settings.texts;

  const pillars = [
    { icon: Flame, label: "Energia Espiritual", desc: "Atmosfera noturna única com identidade própria." },
    { icon: Swords, label: "Batalhas Cobblemon", desc: "Ligas competitivas, estratégia e grandes finais." },
    { icon: Shield, label: "Comunidade Brasileira", desc: "Ambiente organizado, regras claras e suporte ativo." },
  ];

  return (
    <section id="apresentacao" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div className="soul-hud-frame overflow-hidden rounded-2xl bg-surface-deep">
              <img
                src={nightScene.url}
                alt="Cenário noturno oficial do CobbleSouls"
                className="w-full h-auto object-cover transition-transform duration-700 hover:scale-[1.03]"
                loading="lazy"
              />
            </div>

            <div className="space-y-6">
              <SectionHeading
                align="left"
                eyebrow="01 · O Portal"
                title={t.comoFuncionaIntroTitle}
                subtitle={t.comoFuncionaIntroBody}
              />
              <div className="grid gap-3 sm:grid-cols-3">
                {pillars.map((p) => (
                  <div key={p.label} className="soul-card rounded-xl p-4">
                    <p.icon className="text-cyan-glow mb-2.5" size={22} />
                    <h3 className="text-sm font-bold text-foreground">{p.label}</h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 2. Conheça o Universo do Servidor */
export function UniverseSection() {
  const { settings, nations } = useStore();
  const t = settings.texts;

  const cards = [
    { to: "/como-funciona", icon: Info, title: t.homeCardComoFuncionaTitle, desc: t.homeCardComoFuncionaDesc },
    { to: "/modpack", icon: Sparkles, title: t.homeCardModpackTitle, desc: t.homeCardModpackDesc },
    { to: "/ligas", icon: Swords, title: t.homeCardLigasTitle, desc: t.homeCardLigasDesc },
    { to: "/nations", icon: Globe2, title: nations.name, desc: nations.subtitle },
    { to: "/ranks", icon: Trophy, title: t.homeCardRanksTitle, desc: t.homeCardRanksDesc },
    { to: "/regras", icon: Scroll, title: t.homeCardRegrasTitle, desc: t.homeCardRegrasDesc },
  ] as const;

  return (
    <section className="relative py-20 border-y border-primary/15 bg-surface-deep/45 pixel-grid-bg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="02 · Explore o Mundo"
            title={t.homeExploreTitle}
            subtitle="Cada área do CobbleSouls foi construída para guiar sua jornada do primeiro login até o topo das ligas."
          />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.to} delay={i * 60}>
              <Link to={c.to} className="group soul-card flex h-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/18 border border-cyan-glow/30 text-cyan-glow transition-transform duration-300 group-hover:scale-110">
                    <c.icon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-cyan-glow transition-colors">
                    {c.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-glow">
                  Acessar <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 3. Principais Funcionalidades */
export function FeaturesSection() {
  const features = [
    {
      icon: Swords,
      tag: "COMPETITIVO",
      title: "Ligas Pokémon & Monotype",
      desc: "Chaves eliminatórias oficiais com pontuação de confrontos atualizada em tempo real e regras equilibradas.",
      to: "/ligas" as const,
    },
    {
      icon: Globe2,
      tag: "COPA DO MUNDO",
      title: "CobbleSouls Nations League",
      desc: "Fase de grupos com classificação automática, critérios de desempate, mata-mata e disputa de 3º lugar.",
      to: "/nations" as const,
    },
    {
      icon: Trophy,
      tag: "TEMPORADA",
      title: "Ranking Oficial ao Vivo",
      desc: "Acompanhe a corrida pelos pontos da temporada com cabeças das skins Minecraft e pódio atualizado.",
      to: "/ranks" as const,
    },
    {
      icon: Download,
      tag: "INSTALAÇÃO FÁCIL",
      title: "Modpack Original & Pirata",
      desc: "Pacote completo pronto para jogar com suporte ao Launcher Modrinth e instalação manual simplificada.",
      to: "/modpack" as const,
    },
  ];

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="03 · Sistemas do Servidor"
            title="Feito para Treinadores de Verdade"
            subtitle="Competições organizadas, acompanhamento ao vivo e acesso descomplicado em uma única plataforma."
          />
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 70}>
              <Link to={f.to} className="group soul-card flex h-full items-start gap-5 rounded-2xl p-6 sm:p-7">
                <div className="shrink-0 rounded-xl bg-gradient-to-br from-primary/30 to-cyan-glow/15 border border-cyan-glow/35 p-3.5 text-cyan-glow">
                  <f.icon size={26} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-pixel text-[9px] text-cyan-glow tracking-wider">{f.tag}</span>
                  <h3 className="mt-1.5 text-xl font-bold text-foreground group-hover:text-cyan-glow transition-colors">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 4. Destaques e Novidades */
export function HighlightsSection() {
  const state = useStore();
  const t = state.settings.texts;
  const top3 = [...state.ranking].sort((a, b) => b.points - a.points).slice(0, 3);

  return (
    <section className="py-20 border-y border-primary/15 bg-surface-deep/45">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="04 · Em Destaque"
            title="Novidades e Líderes da Temporada"
            subtitle="Fique por dentro dos avisos oficiais e veja quem lidera o ranking do CobbleSouls agora."
          />
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <Reveal>
            <div className="soul-panel soul-hud-frame flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-lg bg-cap-red/15 border border-cap-red/40 px-3 py-1.5 mb-5">
                  <Bell size={15} className="text-cap-red" />
                  <span className="font-pixel text-[9px] uppercase text-foreground">
                    {t.newsEnabled && t.newsTitle ? t.newsTitle : "Avisos da Temporada"}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
                  {t.newsEnabled && t.newsBody
                    ? t.newsBody
                    : `${t.comoFuncionaLaunchTagline} — Lançamento: ${t.comoFuncionaLaunchDate} às ${t.comoFuncionaLaunchTime}.`}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border/40 pt-5">
                <Link to="/como-funciona" className="soul-btn-ghost inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wide">
                  Ver Cronograma <ArrowRight size={14} />
                </Link>
                <Link to="/nations" className="soul-btn-ghost inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wide">
                  Ver Nations League <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="soul-panel rounded-2xl p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 mb-5">
                <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <Medal className="text-gold" size={20} /> Top 3 do Ranking
                </h3>
                <Link to="/ranks" className="text-xs font-semibold uppercase tracking-wider text-cyan-glow hover:underline">
                  Ver todos
                </Link>
              </div>
              {top3.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  O ranking da temporada será atualizado em breve.
                </p>
              ) : (
                <div className="space-y-3">
                  {top3.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3.5 rounded-xl border px-4 py-3 ${
                        idx === 0
                          ? "border-gold/50 bg-gold/10"
                          : idx === 1
                            ? "border-silver/40 bg-silver/8"
                            : "border-bronze/45 bg-bronze/10"
                      }`}
                    >
                      <span
                        className={`font-pixel text-sm w-6 text-center ${
                          idx === 0 ? "text-gold" : idx === 1 ? "text-silver" : "text-bronze"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <img
                        src={store.avatar(p)}
                        alt={p.name}
                        className="h-9 w-9 rounded-md pixel-border shrink-0"
                        style={{ imageRendering: "pixelated" }}
                        loading="lazy"
                      />
                      <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{p.name}</span>
                      <span className="font-pixel text-[10px] text-cyan-glow shrink-0">{p.points} pts</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* 5. Comunidade */
export function CommunitySection() {
  const { settings, contributors } = useStore();
  const t = settings.texts;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="soul-panel relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full blur-3xl"
              style={{ background: "radial-gradient(circle, oklch(0.67 0.21 242 / 30%), transparent 70%)" }}
              aria-hidden
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div className="space-y-5">
                <span className="font-pixel text-[10px] uppercase tracking-widest text-cyan-glow">
                  05 · Comunidade
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground text-glow">
                  Faça parte da nossa comunidade no Discord
                </h2>
                <p className="max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {t.homeCardSobreDesc} Conecte-se com outros treinadores, acompanhe sorteios de ligas, eventos especiais e atualizações em tempo real.
                </p>

                {contributors.length > 0 && (
                  <div className="pt-2">
                    <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-glow">
                      <Heart size={14} className="text-cap-red" /> Apoiadores do Servidor
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {contributors.slice(0, 8).map((c) => (
                        <div
                          key={c.id}
                          className="inline-flex items-center gap-2 rounded-lg glass px-3 py-1.5 text-xs"
                        >
                          <img
                            src={c.avatar || skinUrl(c.name)}
                            alt={c.name}
                            className="h-6 w-6 rounded-sm"
                            style={{ imageRendering: "pixelated" }}
                            loading="lazy"
                          />
                          <span className="font-medium text-foreground">{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={t.homeDiscordUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-xl bg-discord px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-primary-foreground transition-all hover:brightness-110 btn-glow"
                  >
                    <MessageCircle size={18} /> Entrar no Discord
                  </a>
                  <Link
                    to="/sobre"
                    className="soul-btn-ghost inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold uppercase tracking-wider"
                  >
                    Sobre Nós <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              <div className="mx-auto lg:mx-0">
                <img
                  src={mascot.url}
                  alt="Mascote Alma Azul do CobbleSouls"
                  className="h-44 sm:h-56 w-auto animate-float-slow drop-shadow-[0_0_28px_rgba(0,190,255,0.65)] select-none"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 6. Como Começar a Jogar */
export function StartStepsSection({
  serverIp,
  copied,
  onCopyIp,
}: {
  serverIp: string;
  copied: boolean;
  onCopyIp: () => void;
}) {
  const steps = [
    {
      num: "01",
      title: "Baixe o Modpack Oficial",
      desc: "Escolha a versão para Minecraft Original (Modrinth) ou Minecraft Pirata e siga o passo a passo pronto.",
      action: (
        <Link to="/modpack" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-glow hover:underline">
          Ir para Modpack <ArrowRight size={14} />
        </Link>
      ),
    },
    {
      num: "02",
      title: "Adicione o IP do Servidor",
      desc: "Abra o jogo no perfil CobbleSouls, vá em Multiplayer e conecte-se usando o endereço oficial.",
      action: (
        <button onClick={onCopyIp} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-glow hover:underline cursor-pointer">
          {copied ? <Check size={14} className="text-win" /> : <Copy size={14} />}
          {copied ? "IP Copiado!" : serverIp}
        </button>
      ),
    },
    {
      num: "03",
      title: "Capture, Treine e Dispute",
      desc: "Monte seu time, leia as regras básicas e participe das Ligas, Nations League e do Ranking oficial.",
      action: (
        <Link to="/regras" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-glow hover:underline">
          Ver Regras <ArrowRight size={14} />
        </Link>
      ),
    },
  ];

  return (
    <section className="py-20 border-t border-primary/15 bg-surface-deep/45 pixel-grid-bg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="06 · Primeiros Passos"
            title="Como Começar a Jogar"
            subtitle="Em poucos minutos você já estará explorando o mundo e capturando seus primeiros Pokémon."
          />
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.num} delay={i * 80}>
              <div className="soul-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7">
                <div>
                  <span className="font-pixel text-2xl text-cyan-glow/90 text-glow-cyan">{s.num}</span>
                  <h3 className="mt-4 text-xl font-bold text-foreground">{s.title}</h3>
                  <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
                <div className="mt-6 border-t border-border/40 pt-4">{s.action}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 7. Chamada Final */
export function FinalCtaSection({
  serverIp,
  copied,
  onCopyIp,
}: {
  serverIp: string;
  copied: boolean;
  onCopyIp: () => void;
}) {
  const { settings } = useStore();
  return (
    <section className="relative overflow-hidden py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 65% at 50% 50%, oklch(0.45 0.20 244 / 28%), transparent 72%)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-4xl px-4 text-center">
        <Reveal>
          <div className="soul-panel soul-hud-frame rounded-3xl px-6 py-12 sm:px-12 sm:py-16">
            <span className="font-pixel text-[10px] uppercase tracking-widest text-cyan-glow">
              07 · Entre no Portal
            </span>
            <h2 className="mt-3 text-3xl sm:text-5xl font-bold text-foreground text-glow">
              Sua jornada no CobbleSouls começa agora
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
              Copie o IP, baixe o modpack oficial e entre para disputar os títulos da temporada com a comunidade.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                onClick={onCopyIp}
                className="soul-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl px-7 py-4 text-sm font-bold uppercase tracking-wider cursor-pointer"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                <span>{copied ? "IP Copiado!" : `Copiar IP · ${serverIp}`}</span>
              </button>
              <Link
                to="/modpack"
                className="soul-btn-ghost w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-bold uppercase tracking-wider"
              >
                <Download size={18} className="text-cyan-glow" /> Baixar Modpack
              </Link>
              <a
                href={settings.texts.homeDiscordUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-discord px-6 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground transition-all hover:brightness-110 btn-glow"
              >
                <MessageCircle size={18} /> Discord
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}