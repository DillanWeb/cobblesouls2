import { Upload,Plus,Trash2,Settings as SettingsIcon } from "lucide-react";
import { toast } from "sonner";
import { store,useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
export function SettingsEditor() {
  const state = useStore();
  const s = state.settings;
  const setS = (patch: Partial<typeof s>) =>
    store.set((st) => ({ ...st, settings: { ...st.settings, ...patch } }));

  const onFile = (f: File | null) => {
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      toast.error("Imagem muito grande (máx 2MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setS({ logoUrl: String(reader.result) });
      toast.success("Logo atualizada!");
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow inline-flex items-center gap-2"><SettingsIcon size={16}/> Logo do site</h3>
        <div className="flex items-center gap-4">
          <img src={s.logoUrl} alt="Logo atual" className="h-20 w-20 rounded-full ring-2 ring-primary/60" />
          <div className="flex-1 space-y-2">
            <label className="inline-flex items-center gap-2 cursor-pointer font-pixel text-[10px] px-4 py-2 rounded-md bg-primary/20 text-primary hover:bg-primary/30">
              <Upload size={14} /> Enviar nova logo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
            </label>
            <input
              value={s.logoUrl}
              onChange={(e) => setS({ logoUrl: e.target.value })}
              className="w-full rounded-md bg-input px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
              placeholder="ou cole URL da imagem"
            />
          </div>
        </div>
      </section>


      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Servidor Minecraft</h3>
        <Field label="IP do servidor (ex.: play.cobblesouls.com.br)">
          <input
            value={s.serverIp}
            onChange={(e) => setS({ serverIp: e.target.value })}
            className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary font-mono"
            placeholder="play.cobblesouls.com.br"
          />
        </Field>
        <p className="text-[10px] text-muted-foreground">
          Esse IP aparece no botão "copiar IP" da home e é sincronizado para todos os visitantes em tempo real.
        </p>
      </section>



      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Página Inicial (Home)</h3>
        <Field label="Título do herói"><IN value={s.texts.homeHeroTitle} on={(v) => setS({ texts: { ...s.texts, homeHeroTitle: v } })} /></Field>
        <Field label="Subtítulo do herói"><TA value={s.texts.homeHeroSubtitle} on={(v) => setS({ texts: { ...s.texts, homeHeroSubtitle: v } })} /></Field>
        <Field label="Título da seção 'Explore o mundo'"><IN value={s.texts.homeExploreTitle} on={(v) => setS({ texts: { ...s.texts, homeExploreTitle: v } })} /></Field>
        <Field label="Link do Discord"><IN value={s.texts.homeDiscordUrl} on={(v) => setS({ texts: { ...s.texts, homeDiscordUrl: v } })} /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Card 'Como Funciona' — Título"><IN value={s.texts.homeCardComoFuncionaTitle} on={(v) => setS({ texts: { ...s.texts, homeCardComoFuncionaTitle: v } })} /></Field>
          <Field label="Card 'Como Funciona' — Descrição"><IN value={s.texts.homeCardComoFuncionaDesc} on={(v) => setS({ texts: { ...s.texts, homeCardComoFuncionaDesc: v } })} /></Field>
          <Field label="Card 'Sobre' — Título"><IN value={s.texts.homeCardSobreTitle} on={(v) => setS({ texts: { ...s.texts, homeCardSobreTitle: v } })} /></Field>
          <Field label="Card 'Sobre' — Descrição"><IN value={s.texts.homeCardSobreDesc} on={(v) => setS({ texts: { ...s.texts, homeCardSobreDesc: v } })} /></Field>
          <Field label="Card 'Modpack' — Título"><IN value={s.texts.homeCardModpackTitle} on={(v) => setS({ texts: { ...s.texts, homeCardModpackTitle: v } })} /></Field>
          <Field label="Card 'Modpack' — Descrição"><IN value={s.texts.homeCardModpackDesc} on={(v) => setS({ texts: { ...s.texts, homeCardModpackDesc: v } })} /></Field>
          <Field label="Card 'Regras' — Título"><IN value={s.texts.homeCardRegrasTitle} on={(v) => setS({ texts: { ...s.texts, homeCardRegrasTitle: v } })} /></Field>
          <Field label="Card 'Regras' — Descrição"><IN value={s.texts.homeCardRegrasDesc} on={(v) => setS({ texts: { ...s.texts, homeCardRegrasDesc: v } })} /></Field>
        </div>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Aviso / Notícia na Home</h3>
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={s.texts.newsEnabled}
            onChange={(e) => setS({ texts: { ...s.texts, newsEnabled: e.target.checked } })}
          />
          <span className="font-pixel text-[10px] text-muted-foreground">Exibir aviso na home</span>
        </label>
        <Field label="Título do aviso"><IN value={s.texts.newsTitle} on={(v) => setS({ texts: { ...s.texts, newsTitle: v } })} /></Field>
        <Field label="Mensagem do aviso"><TA value={s.texts.newsBody} on={(v) => setS({ texts: { ...s.texts, newsBody: v } })} /></Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Página 'Como Funciona'</h3>
        <Field label="Título"><IN value={s.texts.comoFuncionaTitle} on={(v) => setS({ texts: { ...s.texts, comoFuncionaTitle: v } })} /></Field>
        <Field label="Subtítulo"><IN value={s.texts.comoFuncionaSubtitle} on={(v) => setS({ texts: { ...s.texts, comoFuncionaSubtitle: v } })} /></Field>
        <Field label="Intro — Título"><IN value={s.texts.comoFuncionaIntroTitle} on={(v) => setS({ texts: { ...s.texts, comoFuncionaIntroTitle: v } })} /></Field>
        <Field label="Intro — Corpo"><TA value={s.texts.comoFuncionaIntroBody} on={(v) => setS({ texts: { ...s.texts, comoFuncionaIntroBody: v } })} /></Field>
        <Field label="Eventos Especiais (uma por linha)"><TA value={s.texts.comoFuncionaEventos} on={(v) => setS({ texts: { ...s.texts, comoFuncionaEventos: v } })} /></Field>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Data de Lançamento"><IN value={s.texts.comoFuncionaLaunchDate} on={(v) => setS({ texts: { ...s.texts, comoFuncionaLaunchDate: v } })} /></Field>
          <Field label="Horário"><IN value={s.texts.comoFuncionaLaunchTime} on={(v) => setS({ texts: { ...s.texts, comoFuncionaLaunchTime: v } })} /></Field>
          <Field label="Slogan"><IN value={s.texts.comoFuncionaLaunchTagline} on={(v) => setS({ texts: { ...s.texts, comoFuncionaLaunchTagline: v } })} /></Field>
        </div>
        <Field label="Texto de agradecimento"><TA value={s.texts.comoFuncionaThanks} on={(v) => setS({ texts: { ...s.texts, comoFuncionaThanks: v } })} /></Field>
        <Field label="Despedida"><IN value={s.texts.comoFuncionaFarewell} on={(v) => setS({ texts: { ...s.texts, comoFuncionaFarewell: v } })} /></Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Página de Regras</h3>
        <Field label="Texto de introdução"><TA value={s.texts.regrasIntro} on={(v) => setS({ texts: { ...s.texts, regrasIntro: v } })} /></Field>
        <Field label="Faixa de destaque"><TA value={s.texts.regrasBanner} on={(v) => setS({ texts: { ...s.texts, regrasBanner: v } })} /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Regra 1 — Título"><IN value={s.texts.regrasRule1Title} on={(v) => setS({ texts: { ...s.texts, regrasRule1Title: v } })} /></Field>
          <Field label="Regra 1 — Descrição"><TA value={s.texts.regrasRule1Desc} on={(v) => setS({ texts: { ...s.texts, regrasRule1Desc: v } })} /></Field>
          <Field label="Regra 2 — Título"><IN value={s.texts.regrasRule2Title} on={(v) => setS({ texts: { ...s.texts, regrasRule2Title: v } })} /></Field>
          <Field label="Regra 2 — Descrição"><TA value={s.texts.regrasRule2Desc} on={(v) => setS({ texts: { ...s.texts, regrasRule2Desc: v } })} /></Field>
          <Field label="Regra 3 — Título"><IN value={s.texts.regrasRule3Title} on={(v) => setS({ texts: { ...s.texts, regrasRule3Title: v } })} /></Field>
          <Field label="Regra 3 — Descrição"><TA value={s.texts.regrasRule3Desc} on={(v) => setS({ texts: { ...s.texts, regrasRule3Desc: v } })} /></Field>
        </div>
        <Field label="Tom da comunidade"><TA value={s.texts.regrasTone} on={(v) => setS({ texts: { ...s.texts, regrasTone: v } })} /></Field>
        <Field label="Rodapé"><IN value={s.texts.regrasFooter} on={(v) => setS({ texts: { ...s.texts, regrasFooter: v } })} /></Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Página do Modpack</h3>
        <Field label="Título"><IN value={s.texts.modpackTitle} on={(v) => setS({ texts: { ...s.texts, modpackTitle: v } })} /></Field>
        <Field label="Subtítulo"><IN value={s.texts.modpackSubtitle} on={(v) => setS({ texts: { ...s.texts, modpackSubtitle: v } })} /></Field>
        <Field label="Descrição — Minecraft Original"><TA value={s.texts.modpackOriginalDescription} on={(v) => setS({ texts: { ...s.texts, modpackOriginalDescription: v } })} /></Field>
        <Field label="Descrição — Minecraft Pirata"><TA value={s.texts.modpackPirataDescription} on={(v) => setS({ texts: { ...s.texts, modpackPirataDescription: v } })} /></Field>
        <Field label="Link Modpack Original"><IN value={s.texts.modpackOriginalUrl} on={(v) => setS({ texts: { ...s.texts, modpackOriginalUrl: v } })} /></Field>
        <Field label="Link Modpack Pirata"><IN value={s.texts.modpackPirataUrl} on={(v) => setS({ texts: { ...s.texts, modpackPirataUrl: v } })} /></Field>
        <Field label="Link Launcher Modrinth"><IN value={s.texts.modrinthUrl} on={(v) => setS({ texts: { ...s.texts, modrinthUrl: v } })} /></Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Página 'Sobre Nós'</h3>
        <Field label="Título"><IN value={s.texts.sobreTitle} on={(v) => setS({ texts: { ...s.texts, sobreTitle: v } })} /></Field>
        <Field label="Subtítulo"><IN value={s.texts.sobreSubtitle} on={(v) => setS({ texts: { ...s.texts, sobreSubtitle: v } })} /></Field>
        <Field label="Nome do criador"><IN value={s.texts.sobreCreatorName} on={(v) => setS({ texts: { ...s.texts, sobreCreatorName: v } })} /></Field>
        <Field label="Avatar do criador (URL)"><IN value={s.texts.sobreCreatorAvatar} on={(v) => setS({ texts: { ...s.texts, sobreCreatorAvatar: v } })} /></Field>
        <Field label="Descrição do criador"><TA value={s.texts.sobreCreatorDescription} on={(v) => setS({ texts: { ...s.texts, sobreCreatorDescription: v } })} /></Field>
        <Field label="Destaque 1"><IN value={s.texts.sobreHighlight1} on={(v) => setS({ texts: { ...s.texts, sobreHighlight1: v } })} /></Field>
        <Field label="Destaque 2"><IN value={s.texts.sobreHighlight2} on={(v) => setS({ texts: { ...s.texts, sobreHighlight2: v } })} /></Field>
        <Field label="Destaque 3"><IN value={s.texts.sobreHighlight3} on={(v) => setS({ texts: { ...s.texts, sobreHighlight3: v } })} /></Field>
        <Field label="Despedida"><IN value={s.texts.sobreFarewell} on={(v) => setS({ texts: { ...s.texts, sobreFarewell: v } })} /></Field>
      </section>

      <ContributorsEditor />

    </div>
  );
}

function ContributorsEditor() {
  const state = useStore();
  const list = state.contributors;
  const update = (id: string, patch: Partial<typeof list[number]>) =>
    store.set((s) => ({
      ...s,
      contributors: s.contributors.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  const remove = (id: string) =>
    store.set((s) => ({ ...s, contributors: s.contributors.filter((c) => c.id !== id) }));
  const add = () =>
    store.set((s) => ({
      ...s,
      contributors: [
        ...s.contributors,
        { id: store.uid(), name: "Novo Apoiador" },
      ],
    }));
  const skin = (n: string) => `https://crafthead.net/helm/${encodeURIComponent(n || "Steve")}/64`;

  return (
    <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-pixel text-xs text-cyan-glow">Contribuições — Apoiadores do servidor</h3>
          <p className="text-[10px] text-muted-foreground mt-1">
            Aparece na aba "Sobre Nós". Usa a cabeça da skin do Minecraft pelo nick (crafthead.net).
          </p>
        </div>
        <Button
          onClick={add}
          className="font-pixel text-[10px] px-4 py-2 rounded-md bg-primary/20 text-primary inline-flex items-center gap-2"
        >
          <Plus size={14} /> Adicionar apoiador
        </Button>
      </div>
      {list.length === 0 && (
        <p className="text-xs text-muted-foreground italic">Nenhum apoiador adicionado ainda.</p>
      )}
      <div className="space-y-2">
        {list.map((c) => (
          <div
            key={c.id}
            className="grid grid-cols-1 sm:grid-cols-[56px_minmax(0,1fr)_auto] gap-3 items-center rounded-md bg-background/40 border border-border/60 p-2"
          >
            <img
              src={c.avatar || skin(c.name)}
              alt={c.name}
              className="h-12 w-12 rounded-sm pixel-border"
              style={{ imageRendering: "pixelated" }}
            />
            <input
              value={c.name}
              onChange={(e) => update(c.id, { name: e.target.value })}
              placeholder="Nick (Minecraft)"
              className="rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              value={c.avatar || ""}
              onChange={(e) => update(c.id, { avatar: e.target.value })}
              placeholder="URL avatar (opcional)"
              className="min-w-0 rounded-md bg-input px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              value={c.note || ""}
              onChange={(e) => update(c.id, { note: e.target.value })}
              placeholder="Nota (opcional)"
              className="min-w-0 rounded-md bg-input px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            />
            <Button
              onClick={() => remove(c.id)}
              className="text-destructive hover:opacity-80 p-2"
              aria-label="Remover"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

function IN({ value, on }: { value: string; on: (v: string) => void }) {
  return (
    <input
      value={value}
      onChange={(e) => on(e.target.value)}
      className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
    />
  );
}

function TA({ value, on, rows = 3 }: { value: string; on: (v: string) => void; rows?: number }) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => on(e.target.value)}
      className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
    />
  );
}


function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-pixel text-[10px] text-muted-foreground">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

