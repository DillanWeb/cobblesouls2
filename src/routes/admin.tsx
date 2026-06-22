import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, LogOut, Plus, Trash2, Save, Upload, Settings as SettingsIcon, Trophy } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/PageShell";
import { BracketView, resolvePlayerAt } from "./ligas";
import { PlayerPicker } from "@/components/PlayerPicker";
import {
  isAuthed, login, logout, store, useStore, matchesPerRound,
  type Liga, type Player,
} from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — CobbleSouls" }] }),
  component: AdminPage,
});

function AdminPage() {
  const [authed, setAuthed] = useState(() => isAuthed());
  if (!authed) return <LoginForm onOk={() => setAuthed(true)} />;
  return <Dashboard onLogout={() => { logout(); setAuthed(false); }} />;
}

function LoginForm({ onOk }: { onOk: () => void }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = await login(u, p);
    setBusy(false);
    if (r.ok) {
      toast.success("Bem-vindo, Admin!");
      onOk();
    } else if (r.waitMs && r.waitMs > 1000) {
      toast.error(`Muitas tentativas. Aguarde ${Math.ceil(r.waitMs / 1000)}s.`);
    } else {
      toast.error("Credenciais inválidas");
    }
  };
  return (
    <PageShell title="Admin" subtitle="Área restrita.">
      <form onSubmit={submit} className="mx-auto max-w-sm rounded-xl bg-card border border-border/60 p-8 box-glow space-y-4">
        <Lock className="mx-auto text-cyan-glow" size={36} />
        <div>
          <label className="font-pixel text-[10px] text-cyan-glow">Login</label>
          <input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" className="mt-2 w-full rounded-md bg-input px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div>
          <label className="font-pixel text-[10px] text-cyan-glow">Senha</label>
          <input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" className="mt-2 w-full rounded-md bg-input px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <button disabled={busy} className="w-full rounded-md bg-primary text-primary-foreground font-pixel text-[10px] py-3 hover:bg-cyan-glow transition-colors disabled:opacity-60">
          {busy ? "VERIFICANDO..." : "ENTRAR"}
        </button>
        <p className="text-[10px] text-muted-foreground text-center">
          Acesso protegido com hash SHA-256 e limite de tentativas.
        </p>
      </form>
    </PageShell>
  );
}

type Tab = "ranking" | "pokemon" | "monotype" | "settings";

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const state = useStore();
  const [tab, setTab] = useState<Tab>("ranking");

  const saveAll = () => {
    store.saveAll(store.get());
    toast.success("Tudo salvo!");
  };

  return (
    <PageShell title="Painel Admin" subtitle="Edite ranking, chaves, textos e logo do site.">
      <div className="flex justify-between flex-wrap gap-3 mb-6">
        <div className="flex gap-2 flex-wrap">
          {([
            ["ranking", "Ranking"],
            ["pokemon", "Chave Pokémon"],
            ["monotype", "Chave Monotype"],
            ["settings", "Configurações"],
          ] as [Tab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`font-pixel text-[10px] px-4 py-2 rounded-md ${tab === t ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={saveAll} className="font-pixel text-[10px] px-4 py-2 rounded-md bg-cyan-glow/20 text-cyan-glow inline-flex items-center gap-2 box-glow">
            <Save size={14} /> Salvar tudo
          </button>
          <button onClick={onLogout} className="font-pixel text-[10px] px-4 py-2 rounded-md bg-destructive/80 text-white inline-flex items-center gap-2">
            <LogOut size={14} /> Sair
          </button>
        </div>
      </div>

      {tab === "ranking" && <RankingEditor players={state.ranking} />}
      {tab === "pokemon" && <BracketEditor liga="pokemon" />}
      {tab === "monotype" && <BracketEditor liga="monotype" />}
      {tab === "settings" && <SettingsEditor />}
    </PageShell>
  );
}

function RankingEditor({ players }: { players: Player[] }) {
  const sorted = [...players].sort((a, b) => b.points - a.points);
  const update = (id: string, patch: Partial<Player>) =>
    store.set((s) => ({ ...s, ranking: s.ranking.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const remove = (id: string) =>
    store.set((s) => {
      const ranking = s.ranking.filter((p) => p.id !== id);
      const clearWinners = (w: Record<string, string | null>) => {
        const out: Record<string, string | null> = {};
        for (const [k, v] of Object.entries(w)) out[k] = v === id ? null : v;
        return out;
      };
      const brackets = {
        pokemon: {
          ...s.brackets.pokemon,
          slots: s.brackets.pokemon.slots.map((b) => (b.playerId === id ? { ...b, playerId: null } : b)),
          winners: clearWinners(s.brackets.pokemon.winners),
        },
        monotype: {
          ...s.brackets.monotype,
          slots: s.brackets.monotype.slots.map((b) => (b.playerId === id ? { ...b, playerId: null } : b)),
          winners: clearWinners(s.brackets.monotype.winners),
        },
      };
      return { ...s, ranking, brackets };
    });
  const add = () =>
    store.set((s) => ({ ...s, ranking: [...s.ranking, { id: store.uid(), name: "Novo Jogador", points: 0 }] }));

  return (
    <div className="space-y-3">
      <button onClick={add} className="font-pixel text-[10px] px-4 py-2 rounded-md bg-primary/20 text-primary inline-flex items-center gap-2">
        <Plus size={14} /> Adicionar Jogador
      </button>
      {sorted.map((p, i) => (
        <div key={p.id} className="grid grid-cols-[40px_60px_1fr_120px_120px_auto] gap-3 items-center rounded-md bg-card border border-border/60 p-3">
          <span className="font-pixel text-xs text-cyan-glow text-center">#{i + 1}</span>
          <img src={store.avatar(p)} alt={p.name} className="h-10 w-10 rounded-sm pixel-border" style={{ imageRendering: "pixelated" }} />
          <input
            value={p.name}
            onChange={(e) => update(p.id, { name: e.target.value })}
            className="rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            placeholder="Nome do jogador"
          />
          <input
            value={p.avatar || ""}
            onChange={(e) => update(p.id, { avatar: e.target.value || undefined })}
            className="rounded-md bg-input px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            placeholder="URL foto (opcional)"
          />
          <div className="flex items-center gap-1">
            <button onClick={() => update(p.id, { points: Math.max(0, p.points - 1) })} className="font-pixel text-xs px-2 py-1 rounded bg-secondary hover:bg-primary/30">−</button>
            <input
              type="number"
              value={p.points}
              onChange={(e) => update(p.id, { points: Number(e.target.value) || 0 })}
              className="w-16 text-center rounded-md bg-input px-1 py-1 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <button onClick={() => update(p.id, { points: p.points + 1 })} className="font-pixel text-xs px-2 py-1 rounded bg-secondary hover:bg-primary/30">+</button>
          </div>
          <button onClick={() => remove(p.id)} className="text-destructive hover:opacity-80 p-2"><Trash2 size={16} /></button>
        </div>
      ))}
    </div>
  );
}

const SIZES = [2, 4, 8, 16, 20, 32];

function roundName(m: number): string {
  if (m === 1) return "Final";
  if (m === 2) return "Semifinais";
  if (m === 4) return "Quartas";
  if (m === 8) return "Oitavas";
  return `Rodada (${m})`;
}

function BracketEditor({ liga }: { liga: Liga }) {
  const state = useStore();
  const bracket = state.brackets[liga];
  const players = state.ranking;
  const [custom, setCustom] = useState<number>(bracket.slots.length);

  const setSlot = (id: string, playerId: string | null) =>
    store.set((s) => ({
      ...s,
      brackets: {
        ...s.brackets,
        [liga]: { ...s.brackets[liga], slots: s.brackets[liga].slots.map((b) => (b.id === id ? { ...b, playerId } : b)) },
      },
    }));

  const setSize = (n: number) => {
    store.resizeBracket(liga, n);
    setCustom(Math.max(2, Math.min(64, Math.floor(n))));
  };

  const setWinner = (round: number, slot: number, playerId: string | null) =>
    store.set((s) => {
      const b = s.brackets[liga];
      const winners = { ...b.winners };
      const key = `${round}:${slot}`;
      if (playerId) winners[key] = playerId;
      else delete winners[key];
      return { ...s, brackets: { ...s.brackets, [liga]: { ...b, winners } } };
    });

  const setMatchPoints = (round: number, slotIndex: number, value: number) =>
    store.set((s) => {
      const b = s.brackets[liga];
      const matchPoints = { ...b.matchPoints, [`${round}:${slotIndex}`]: value };
      return { ...s, brackets: { ...s.brackets, [liga]: { ...b, matchPoints } } };
    });

  const mpr = matchesPerRound(bracket.slots.length);
  const byId = new Map(players.map((p) => [p.id, p]));

  return (
    <div className="space-y-10">
      {/* Tamanho da chave */}
      <div className="rounded-xl bg-card/50 border border-border/60 p-5 space-y-4">
        <h3 className="font-pixel text-[11px] text-cyan-glow">Tamanho da chave</h3>
        <div className="flex flex-wrap items-center gap-3">
          {SIZES.map((n) => (
            <button
              key={n}
              onClick={() => setSize(n)}
              className={`font-pixel text-[10px] px-3 py-2 rounded-md ${bracket.slots.length === n ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary border border-border/60"}`}
            >
              {n} slots
            </button>
          ))}
          <div className="flex items-center gap-2 ml-2">
            <label className="font-pixel text-[10px] text-muted-foreground">Personalizado:</label>
            <input
              type="number"
              min={2}
              max={64}
              value={custom}
              onChange={(e) => setCustom(Number(e.target.value) || 2)}
              className="w-20 rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={() => setSize(custom)}
              className="font-pixel text-[10px] px-3 py-2 rounded-md bg-cyan-glow/20 text-cyan-glow"
            >
              Aplicar
            </button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground">
          Trocar o tamanho da chave limpa os avanços (semifinais, final, campeão).
        </p>
      </div>

      {/* Round 0 — entrada de jogadores */}
      <div>
        <h3 className="font-pixel text-[11px] text-cyan-glow mb-4">
          1ª Rodada — Jogadores iniciais ({bracket.slots.length} slots)
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-2">
          {bracket.slots.map((s, i) => (
            <div key={s.id} className="rounded-md bg-card border border-border/60 p-3 box-glow">
              <span className="font-pixel text-[10px] text-cyan-glow">Slot #{i + 1}</span>
              <div className="mt-2">
                <PlayerPicker
                  value={s.playerId}
                  onChange={(id) => setSlot(s.id, id)}
                  players={players}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rodadas posteriores — semifinais, final, etc. */}
      {mpr.map((m, r) => {
        if (r === 0) return null; // round 0 covered above
        const prev = mpr[r - 1];
        // candidates for each slot: players in (round r-1)'s match pair
        return (
          <div key={r}>
            <h3 className="font-pixel text-[11px] text-cyan-glow mb-4">{roundName(m)} — escolha quem avança</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Array.from({ length: prev }, (_, slotIdx) => {
                // each slot in this round = winner of match `slotIdx` from previous round
                const a = resolvePlayerAt(bracket, byId, r - 1, slotIdx * 2);
                const b = resolvePlayerAt(bracket, byId, r - 1, slotIdx * 2 + 1);
                const candidates = [a, b].filter((x): x is Player => !!x);
                const winnerId = bracket.winners[`${r - 1}:${slotIdx}`] ?? null;
                return (
                  <div key={slotIdx} className="rounded-md bg-card border border-border/60 p-3 box-glow">
                    <span className="font-pixel text-[10px] text-cyan-glow">
                      Confronto #{slotIdx + 1}
                    </span>
                    <p className="text-[10px] text-muted-foreground mt-1 truncate">
                      {a?.name ?? "?"} vs {b?.name ?? "?"}
                    </p>
                    <div className="mt-2">
                      <PlayerPicker
                        value={winnerId}
                        onChange={(id) => setWinner(r - 1, slotIdx, id)}
                        players={candidates}
                        placeholder="— Vencedor —"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Campeão (vencedor da final) */}
      <div>
        <h3 className="font-pixel text-[11px] text-cyan-glow mb-4 inline-flex items-center gap-2">
          <Trophy className="text-yellow-400" size={16} /> Campeão
        </h3>
        <div className="max-w-md rounded-md bg-card border border-border/60 p-3 box-glow">
          {(() => {
            const finalRound = mpr.length - 1;
            const a = resolvePlayerAt(bracket, byId, finalRound, 0);
            const b = resolvePlayerAt(bracket, byId, finalRound, 1);
            const candidates = [a, b].filter((x): x is Player => !!x);
            const winnerId = bracket.winners[`${finalRound}:0`] ?? null;
            return (
              <>
                <p className="text-[10px] text-muted-foreground mb-2">
                  Final: {a?.name ?? "?"} vs {b?.name ?? "?"}
                </p>
                <PlayerPicker
                  value={winnerId}
                  onChange={(id) => setWinner(finalRound, 0, id)}
                  players={candidates}
                  placeholder="— Campeão —"
                />
              </>
            );
          })()}
        </div>
      </div>

      {/* Pontuação dos confrontos */}
      <div>
        <h3 className="font-pixel text-[11px] text-cyan-glow mb-2">Pontuação dos confrontos</h3>
        <p className="text-[10px] text-muted-foreground mb-4">
          Digite a pontuação de cada lado. Quem tiver mais pontos fica <span className="text-emerald-400">verde</span>, quem tiver menos fica <span className="text-red-400">vermelho</span>.
        </p>
        <div className="space-y-6">
          {mpr.map((m, r) => (
            <div key={r}>
              <h4 className="font-pixel text-[10px] text-primary mb-2">{roundName(m)}</h4>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Array.from({ length: m }, (_, i) => {
                  const a = resolvePlayerAt(bracket, byId, r, i * 2);
                  const b = resolvePlayerAt(bracket, byId, r, i * 2 + 1);
                  const aKey = `${r}:${i * 2}`;
                  const bKey = `${r}:${i * 2 + 1}`;
                  const aPts = bracket.matchPoints[aKey];
                  const bPts = bracket.matchPoints[bKey];
                  const has = aPts !== undefined && bPts !== undefined;
                  const aWins = has && aPts > bPts;
                  const bWins = has && bPts > aPts;
                  const tint = (wins: boolean, loses: boolean) =>
                    wins
                      ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300"
                      : loses
                        ? "border-red-500/60 bg-red-500/10 text-red-300"
                        : "border-border/60";
                  return (
                    <div key={i} className="rounded-md bg-card border border-border/60 p-3 box-glow space-y-2">
                      <span className="font-pixel text-[10px] text-cyan-glow">Confronto #{i + 1}</span>
                      <div className={`flex items-center gap-2 rounded px-2 py-1.5 border ${tint(aWins, bWins)}`}>
                        <span className="font-pixel text-[10px] flex-1 truncate">{a?.name ?? "?"}</span>
                        <input
                          type="number"
                          value={aPts ?? ""}
                          onChange={(e) =>
                            setMatchPoints(r, i * 2, e.target.value === "" ? 0 : Number(e.target.value))
                          }
                          className="w-16 rounded bg-input px-2 py-1 text-sm font-pixel text-center outline-none focus:ring-1 focus:ring-primary"
                          placeholder="0"
                        />
                      </div>
                      <div className={`flex items-center gap-2 rounded px-2 py-1.5 border ${tint(bWins, aWins)}`}>
                        <span className="font-pixel text-[10px] flex-1 truncate">{b?.name ?? "?"}</span>
                        <input
                          type="number"
                          value={bPts ?? ""}
                          onChange={(e) =>
                            setMatchPoints(r, i * 2 + 1, e.target.value === "" ? 0 : Number(e.target.value))
                          }
                          className="w-16 rounded bg-input px-2 py-1 text-sm font-pixel text-center outline-none focus:ring-1 focus:ring-primary"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div>
        <h3 className="font-pixel text-[11px] text-cyan-glow mb-4">Visualização da chave</h3>
        <BracketView bracket={bracket} players={players} />
      </div>
    </div>
  );
}

function SettingsEditor() {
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
        <h3 className="font-pixel text-xs text-cyan-glow">Página de Ranks</h3>
        <Field label="Título">
          <input value={s.ranksTitle} onChange={(e) => setS({ ranksTitle: e.target.value })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Subtítulo (ex.: — TOP 10 —)">
          <input value={s.ranksSubtitle} onChange={(e) => setS({ ranksSubtitle: e.target.value })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Quantidade exibida">
          <input type="number" min={1} max={50} value={s.ranksCount} onChange={(e) => setS({ ranksCount: Math.max(1, Number(e.target.value) || 10) })} className="w-32 rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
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
        <h3 className="font-pixel text-xs text-cyan-glow">Títulos das Ligas</h3>
        <Field label="Título — Liga Pokémon">
          <input value={s.ligaTitles.pokemon} onChange={(e) => setS({ ligaTitles: { ...s.ligaTitles, pokemon: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Título — Liga Monotype">
          <input value={s.ligaTitles.monotype} onChange={(e) => setS({ ligaTitles: { ...s.ligaTitles, monotype: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Textos das Ligas</h3>
        <p className="text-[10px] text-muted-foreground">
          Editado aqui, atualiza em tempo real para todos os visitantes.
        </p>
        <Field label="Descrição — Liga Pokémon">
          <textarea rows={4} value={s.texts.ligaPokemonAbout} onChange={(e) => setS({ texts: { ...s.texts, ligaPokemonAbout: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="OBS — Liga Pokémon">
          <textarea rows={3} value={s.texts.ligaPokemonNote} onChange={(e) => setS({ texts: { ...s.texts, ligaPokemonNote: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Descrição — Liga Monotype">
          <textarea rows={4} value={s.texts.ligaMonotypeAbout} onChange={(e) => setS({ texts: { ...s.texts, ligaMonotypeAbout: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Pokémon Coringa — Liga Monotype">
          <textarea rows={3} value={s.texts.ligaMonotypeCoringa} onChange={(e) => setS({ texts: { ...s.texts, ligaMonotypeCoringa: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="OBS — Liga Monotype">
          <textarea rows={3} value={s.texts.ligaMonotypeNote} onChange={(e) => setS({ texts: { ...s.texts, ligaMonotypeNote: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Aviso de itens de cura (ambas as ligas)">
          <textarea rows={2} value={s.texts.ligasHealWarning} onChange={(e) => setS({ texts: { ...s.texts, ligasHealWarning: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Textos do Modpack</h3>
        <Field label="Descrição — Minecraft Original">
          <textarea rows={3} value={s.texts.modpackOriginalDescription} onChange={(e) => setS({ texts: { ...s.texts, modpackOriginalDescription: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Descrição — Minecraft Pirata">
          <textarea rows={3} value={s.texts.modpackPirataDescription} onChange={(e) => setS({ texts: { ...s.texts, modpackPirataDescription: e.target.value } })} className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary" />
        </Field>
      </section>

    </div>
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
