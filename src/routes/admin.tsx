import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Lock, LogOut, Plus, Trash2, Save, Upload, Settings as SettingsIcon, Trophy, Shuffle, Globe2 } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/PageShell";
import { BracketView, resolvePlayerAt } from "./ligas";
import { PlayerPicker } from "@/components/PlayerPicker";
import { RouletteDraw, type RouletteSlot } from "@/components/RouletteDraw";
import {
  isAuthed, login, logout, store, useStore, matchesPerRound,
  buildEmptyGroups, generateRoundRobin, computeStandings, resolveMatchWinner,
  buildKnockoutFromGroups,
  type Liga, type Player, type NationsMatch, type NationsGroup,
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
    <PageShell eyebrow="Área Restrita" title="Admin" subtitle="Acesso exclusivo para gerenciamento do CobbleSouls.">
      <form onSubmit={submit} className="mx-auto max-w-sm rounded-2xl soul-panel soul-hud-frame p-8 space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/20 border border-cyan-glow/35">
          <Lock className="text-cyan-glow" size={26} />
        </div>
        <div>
          <label className="font-pixel text-[10px] text-cyan-glow">Login</label>
          <input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" className="mt-2 w-full rounded-lg border border-border/60 bg-input px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div>
          <label className="font-pixel text-[10px] text-cyan-glow">Senha</label>
          <input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" className="mt-2 w-full rounded-lg border border-border/60 bg-input px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <button disabled={busy} className="w-full soul-btn-primary rounded-xl py-3 text-xs font-bold uppercase tracking-wider disabled:opacity-60 cursor-pointer">
          {busy ? "VERIFICANDO..." : "ENTRAR"}
        </button>
        <p className="text-[10px] text-muted-foreground text-center">
          Acesso protegido com hash SHA-256 e limite de tentativas.
        </p>
      </form>
    </PageShell>
  );
}

type Tab = "ranking" | "pokemon" | "monotype" | "nations" | "settings";

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const state = useStore();
  const [tab, setTab] = useState<Tab>("ranking");

  const saveAll = () => {
    store.saveAll(store.get());
    toast.success("Tudo salvo!");
  };

  return (
    <PageShell eyebrow="Gerenciamento" title="Painel Admin" subtitle="Edite ranking, chaves, textos e logo do site em tempo real.">
      <div className="soul-panel rounded-2xl p-4 flex justify-between flex-wrap gap-3 mb-6">
        <div className="flex gap-2 flex-wrap">
          {([
            ["ranking", "Ranking"],
            ["pokemon", "Chave Pokémon"],
            ["monotype", "Chave Monotype"],
            ["nations", "Nations League"],
            ["settings", "Configurações"],
          ] as [Tab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all cursor-pointer ${tab === t ? "soul-btn-primary" : "soul-btn-ghost text-muted-foreground hover:text-cyan-glow"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={saveAll} className="soul-btn-ghost px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide text-cyan-glow inline-flex items-center gap-2 cursor-pointer">
            <Save size={14} /> Salvar tudo
          </button>
          <button onClick={onLogout} className="px-4 py-2.5 rounded-xl bg-destructive/85 hover:bg-destructive text-destructive-foreground text-xs font-bold uppercase tracking-wide inline-flex items-center gap-2 transition-colors cursor-pointer">
            <LogOut size={14} /> Sair
          </button>
        </div>
      </div>

      {tab === "ranking" && <RankingEditor players={state.ranking} />}
      {tab === "pokemon" && <BracketEditor liga="pokemon" />}
      {tab === "monotype" && <BracketEditor liga="monotype" />}
      {tab === "nations" && <NationsEditor />}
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
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <h3 className="font-pixel text-[11px] text-cyan-glow">
            1ª Rodada — Jogadores iniciais ({bracket.slots.length} slots)
          </h3>
          <BracketDrawButton liga={liga} />
        </div>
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
                  const has = aPts !== undefined || bPts !== undefined;
                  const aVal = aPts ?? 0;
                  const bVal = bPts ?? 0;
                  const aWins = has && aVal > bVal;
                  const bWins = has && bVal > aVal;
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
        <p className="text-[10px] text-muted-foreground">Atualiza em tempo real para todos os visitantes.</p>
        <Field label="Descrição — Liga Pokémon"><TA value={s.texts.ligaPokemonAbout} on={(v) => setS({ texts: { ...s.texts, ligaPokemonAbout: v } })} /></Field>
        <Field label="Regras — Liga Pokémon (uma por linha)"><TA value={s.texts.ligaPokemonRules} on={(v) => setS({ texts: { ...s.texts, ligaPokemonRules: v } })} /></Field>
        <Field label="OBS — Liga Pokémon"><TA value={s.texts.ligaPokemonNote} on={(v) => setS({ texts: { ...s.texts, ligaPokemonNote: v } })} /></Field>
        <Field label="Descrição — Liga Monotype"><TA value={s.texts.ligaMonotypeAbout} on={(v) => setS({ texts: { ...s.texts, ligaMonotypeAbout: v } })} /></Field>
        <Field label="Regras — Liga Monotype (uma por linha)"><TA value={s.texts.ligaMonotypeRules} on={(v) => setS({ texts: { ...s.texts, ligaMonotypeRules: v } })} /></Field>
        <Field label="Pokémon Coringa — Liga Monotype"><TA value={s.texts.ligaMonotypeCoringa} on={(v) => setS({ texts: { ...s.texts, ligaMonotypeCoringa: v } })} /></Field>
        <Field label="OBS — Liga Monotype"><TA value={s.texts.ligaMonotypeNote} on={(v) => setS({ texts: { ...s.texts, ligaMonotypeNote: v } })} /></Field>
        <Field label="Aviso de itens de cura (ambas as ligas)"><TA value={s.texts.ligasHealWarning} on={(v) => setS({ texts: { ...s.texts, ligasHealWarning: v } })} /></Field>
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
          <Field label="Card 'Ranks' — Título"><IN value={s.texts.homeCardRanksTitle} on={(v) => setS({ texts: { ...s.texts, homeCardRanksTitle: v } })} /></Field>
          <Field label="Card 'Ranks' — Descrição"><IN value={s.texts.homeCardRanksDesc} on={(v) => setS({ texts: { ...s.texts, homeCardRanksDesc: v } })} /></Field>
          <Field label="Card 'Ligas' — Título"><IN value={s.texts.homeCardLigasTitle} on={(v) => setS({ texts: { ...s.texts, homeCardLigasTitle: v } })} /></Field>
          <Field label="Card 'Ligas' — Descrição"><IN value={s.texts.homeCardLigasDesc} on={(v) => setS({ texts: { ...s.texts, homeCardLigasDesc: v } })} /></Field>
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
        <Field label="Formas de Ganhar Pontos (uma por linha)"><TA value={s.texts.comoFuncionaPontos} on={(v) => setS({ texts: { ...s.texts, comoFuncionaPontos: v } })} /></Field>
        <Field label="Eventos Especiais (uma por linha)"><TA value={s.texts.comoFuncionaEventos} on={(v) => setS({ texts: { ...s.texts, comoFuncionaEventos: v } })} /></Field>
        <Field label="Sistema Competitivo (uma por linha)"><TA value={s.texts.comoFuncionaCompetitivo} on={(v) => setS({ texts: { ...s.texts, comoFuncionaCompetitivo: v } })} /></Field>
        <Field label="Premiação Final (uma por linha)"><TA value={s.texts.comoFuncionaPremiacao} on={(v) => setS({ texts: { ...s.texts, comoFuncionaPremiacao: v } })} /></Field>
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
        <button
          onClick={add}
          className="font-pixel text-[10px] px-4 py-2 rounded-md bg-primary/20 text-primary inline-flex items-center gap-2"
        >
          <Plus size={14} /> Adicionar apoiador
        </button>
      </div>
      {list.length === 0 && (
        <p className="text-xs text-muted-foreground italic">Nenhum apoiador adicionado ainda.</p>
      )}
      <div className="space-y-2">
        {list.map((c) => (
          <div
            key={c.id}
            className="grid grid-cols-[56px_1fr_1fr_1fr_auto] gap-3 items-center rounded-md bg-background/40 border border-border/60 p-2"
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
              onChange={(e) => update(c.id, { avatar: e.target.value || undefined })}
              placeholder="URL avatar (opcional)"
              className="rounded-md bg-input px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              value={c.note || ""}
              onChange={(e) => update(c.id, { note: e.target.value || undefined })}
              placeholder="Nota (opcional)"
              className="rounded-md bg-input px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={() => remove(c.id)}
              className="text-destructive hover:opacity-80 p-2"
              aria-label="Remover"
            >
              <Trash2 size={16} />
            </button>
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

// =========================================================
// BracketDrawButton — sorteia jogadores aleatórios para os slots da 1ª rodada
// =========================================================
function BracketDrawButton({ liga }: { liga: Liga }) {
  const state = useStore();
  const bracket = state.brackets[liga];
  const players = state.ranking;
  const [open, setOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const slots: RouletteSlot[] = bracket.slots.map((_, i) => ({
    key: String(i),
    label: `Slot #${i + 1}`,
  }));
  const selectedPool = useMemo(
    () => players.filter((p) => selectedIds.has(p.id)),
    [players, selectedIds],
  );
  const toggleSel = (id: string) =>
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const handleComplete = (assignments: Record<string, string | null>) => {
    store.set((s) => {
      const b = s.brackets[liga];
      return {
        ...s,
        brackets: {
          ...s.brackets,
          [liga]: {
            ...b,
            slots: b.slots.map((sl, i) => ({ ...sl, playerId: assignments[String(i)] ?? null })),
            winners: {},
            matchPoints: {},
          },
        },
      };
    });
    toast.success("1ª rodada sorteada!");
  };

  const openDraw = () => {
    if (selectedPool.length < slots.length) {
      toast.error(
        `Selecione pelo menos ${slots.length} jogadores (marcados: ${selectedPool.length}).`,
      );
      return;
    }
    setOpen(true);
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="font-pixel text-[10px] text-cyan-glow">
          Participantes da roleta
          <span className="ml-2 text-muted-foreground">
            ({selectedPool.length}/{slots.length} necessários · {players.length} no ranking)
          </span>
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedIds(new Set(players.map((p) => p.id)))}
            className="font-pixel text-[9px] px-3 py-1.5 rounded-md bg-secondary text-muted-foreground hover:text-primary"
          >
            Selecionar todos
          </button>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="font-pixel text-[9px] px-3 py-1.5 rounded-md bg-secondary text-muted-foreground hover:text-primary"
          >
            Limpar seleção
          </button>
        </div>
      </div>
      {players.length === 0 ? (
        <p className="text-[10px] text-muted-foreground italic">
          Nenhum jogador no ranking. Adicione jogadores na aba Ranking.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto rounded-md border border-border/40 bg-background/40 p-3">
          {players.map((p) => {
            const checked = selectedIds.has(p.id);
            return (
              <label
                key={p.id}
                className={`flex items-center gap-2 rounded px-2 py-1.5 cursor-pointer transition-colors ${
                  checked
                    ? "bg-primary/20 border border-primary/60"
                    : "bg-background/60 border border-border/40 hover:border-primary/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSel(p.id)}
                  className="shrink-0"
                />
                <img
                  src={store.avatar(p)}
                  alt=""
                  className="h-5 w-5 rounded-sm shrink-0"
                  style={{ imageRendering: "pixelated" }}
                />
                <span className="font-pixel text-[10px] truncate">{p.name}</span>
              </label>
            );
          })}
        </div>
      )}
      <button
        onClick={openDraw}
        className="font-pixel text-[10px] px-3 py-2 rounded-md bg-cyan-glow/20 text-cyan-glow inline-flex items-center gap-2 box-glow"
      >
        <Shuffle size={14} /> Sortear 1ª Rodada (Roleta)
      </button>
      <RouletteDraw
        open={open}
        onClose={() => setOpen(false)}
        title={`Sorteio da 1ª Rodada — ${liga === "pokemon" ? "Liga Pokémon" : "Liga Monotype"}`}
        pool={selectedPool}
        slots={slots}
        onComplete={handleComplete}
      />
    </div>
  );
}

// =========================================================
// NationsEditor
// =========================================================
function NationsEditor() {
  const state = useStore();
  const nl = state.nations;
  const players = state.ranking;
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const [drawOpen, setDrawOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const totalSlots = nl.groupsCount * nl.playersPerGroup;
  const selectedPool = useMemo(
    () => players.filter((p) => selectedIds.has(p.id)),
    [players, selectedIds],
  );
  const toggleSel = (id: string) =>
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const selectAll = () => setSelectedIds(new Set(players.map((p) => p.id)));
  const selectNone = () => setSelectedIds(new Set());

  const updateNL = (patch: Partial<typeof nl>) =>
    store.set((s) => ({ ...s, nations: { ...s.nations, ...patch } }));

  const rebuildGroups = (groupsCount: number, perGroup: number) => {
    store.set((s) => ({
      ...s,
      nations: {
        ...s.nations,
        groupsCount,
        playersPerGroup: perGroup,
        groups: buildEmptyGroups(groupsCount, perGroup),
        ko: { generated: false, rounds: [], thirdPlace: null },
      },
    }));
  };

  const setGroupName = (gid: string, name: string) =>
    store.set((s) => ({
      ...s,
      nations: {
        ...s.nations,
        groups: s.nations.groups.map((g) => (g.id === gid ? { ...g, name } : g)),
      },
    }));

  const setGroupPlayer = (gid: string, slotIdx: number, playerId: string | null) =>
    store.set((s) => ({
      ...s,
      nations: {
        ...s.nations,
        groups: s.nations.groups.map((g) => {
          if (g.id !== gid) return g;
          const playerIds = g.playerIds.map((x, i) => (i === slotIdx ? playerId : x));
          return { ...g, playerIds, matches: generateRoundRobin(playerIds) };
        }),
      },
    }));

  const setMatchScore = (
    gid: string,
    mid: string,
    field: "homeScore" | "awayScore",
    value: number,
  ) =>
    store.set((s) => ({
      ...s,
      nations: {
        ...s.nations,
        groups: s.nations.groups.map((g) =>
          g.id !== gid
            ? g
            : {
                ...g,
                matches: g.matches.map((m) =>
                  m.id !== mid ? m : { ...m, [field]: value, played: true },
                ),
              },
        ),
      },
    }));

  const setMatchTiebreak = (gid: string, mid: string, winnerId: string | null) =>
    store.set((s) => ({
      ...s,
      nations: {
        ...s.nations,
        groups: s.nations.groups.map((g) =>
          g.id !== gid
            ? g
            : { ...g, matches: g.matches.map((m) => (m.id !== mid ? m : { ...m, tiebreakWinnerId: winnerId })) },
        ),
      },
    }));

  const setKoScore = (
    roundIdx: number,
    mid: string,
    field: "homeScore" | "awayScore",
    value: number,
  ) =>
    store.set((s) => {
      const ko = s.nations.ko;
      const rounds = ko.rounds.map((r, i) =>
        i !== roundIdx
          ? r
          : { ...r, matches: r.matches.map((m) => (m.id !== mid ? m : { ...m, [field]: value, played: true })) },
      );
      // propagate winners forward
      for (let i = 0; i < rounds.length - 1; i++) {
        const next = rounds[i + 1];
        rounds[i + 1] = {
          ...next,
          matches: next.matches.map((nm, idx) => ({
            ...nm,
            homeId: resolveMatchWinner(rounds[i].matches[idx * 2]) ?? nm.homeId,
            awayId: resolveMatchWinner(rounds[i].matches[idx * 2 + 1]) ?? nm.awayId,
          })),
        };
      }
      return { ...s, nations: { ...s.nations, ko: { ...ko, rounds } } };
    });

  const setKoTiebreak = (roundIdx: number, mid: string, winnerId: string | null) =>
    store.set((s) => {
      const ko = s.nations.ko;
      const rounds = ko.rounds.map((r, i) =>
        i !== roundIdx
          ? r
          : { ...r, matches: r.matches.map((m) => (m.id !== mid ? m : { ...m, tiebreakWinnerId: winnerId })) },
      );
      return { ...s, nations: { ...s.nations, ko: { ...ko, rounds } } };
    });

  const setThirdPlaceScore = (
    field: "homeScore" | "awayScore",
    value: number,
  ) =>
    store.set((s) => {
      const tp = s.nations.ko.thirdPlace;
      if (!tp) return s;
      return {
        ...s,
        nations: {
          ...s.nations,
          ko: { ...s.nations.ko, thirdPlace: { ...tp, [field]: value, played: true } },
        },
      };
    });

  const drawGroups = () => {
    if (selectedPool.length < totalSlots) {
      toast.error(
        `Selecione pelo menos ${totalSlots} jogadores (marcados: ${selectedPool.length}).`,
      );
      return;
    }
    setDrawOpen(true);
  };

  const drawSlots: RouletteSlot[] = nl.groups.flatMap((g, gi) =>
    g.playerIds.map((_, si) => ({
      key: `${gi}:${si}`,
      label: `${g.name} — Vaga ${si + 1}`,
    })),
  );

  const handleDrawComplete = (assignments: Record<string, string | null>) => {
    store.set((s) => {
      const groups = s.nations.groups.map((g, gi) => {
        const playerIds = g.playerIds.map((_, si) => assignments[`${gi}:${si}`] ?? null);
        return { ...g, playerIds, matches: generateRoundRobin(playerIds) };
      });
      return {
        ...s,
        nations: {
          ...s.nations,
          groups,
          ko: { generated: false, rounds: [], thirdPlace: null },
        },
      };
    });
    toast.success("Grupos sorteados!");
  };

  const generateKO = () => {
    store.set((s) => ({
      ...s,
      nations: {
        ...s.nations,
        ko: buildKnockoutFromGroups(
          s.nations.groups,
          s.nations.qualifyPerGroup,
          s.nations.includeRoundOf16,
          s.nations.includeThirdPlace,
        ),
      },
    }));
    toast.success("Mata-mata gerado!");
  };

  // auto-fill thirdPlace homeId/awayId from semifinal losers if both decided
  useMemo(() => {
    const ko = state.nations.ko;
    if (!ko.thirdPlace) return null;
    const semis = ko.rounds.find((r) => r.matches.length === 2);
    if (!semis) return null;
    const losers = semis.matches.map((m) => {
      const w = resolveMatchWinner(m);
      if (!w || !m.homeId || !m.awayId) return null;
      return w === m.homeId ? m.awayId : m.homeId;
    });
    if (losers[0] && losers[1] &&
        (losers[0] !== ko.thirdPlace.homeId || losers[1] !== ko.thirdPlace.awayId)) {
      store.set((s) => ({
        ...s,
        nations: {
          ...s.nations,
          ko: {
            ...s.nations.ko,
            thirdPlace: {
              ...s.nations.ko.thirdPlace!,
              homeId: losers[0],
              awayId: losers[1],
            },
          },
        },
      }));
    }
    return null;
  }, [state.nations.ko]);

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow inline-flex items-center gap-2">
          <Globe2 size={16} /> Identidade da competição
        </h3>
        <Field label="Nome da competição">
          <IN value={nl.name} on={(v) => updateNL({ name: v })} />
        </Field>
        <Field label="Subtítulo">
          <IN value={nl.subtitle} on={(v) => updateNL({ subtitle: v })} />
        </Field>
        <Field label="Descrição / regulamento curto">
          <TA value={nl.description} on={(v) => updateNL({ description: v })} />
        </Field>
        <Field label="Critério de desempate em partidas empatadas">
          <TA value={nl.tiebreakRule} on={(v) => updateNL({ tiebreakRule: v })} />
        </Field>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <h3 className="font-pixel text-xs text-cyan-glow">Formato</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Quantidade de grupos">
            <input
              type="number"
              min={1}
              max={16}
              value={nl.groupsCount}
              onChange={(e) => {
                const n = Math.max(1, Math.min(16, Number(e.target.value) || 1));
                rebuildGroups(n, nl.playersPerGroup);
              }}
              className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </Field>
          <Field label="Jogadores por grupo">
            <input
              type="number"
              min={2}
              max={16}
              value={nl.playersPerGroup}
              onChange={(e) => {
                const n = Math.max(2, Math.min(16, Number(e.target.value) || 2));
                rebuildGroups(nl.groupsCount, n);
              }}
              className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </Field>
          <Field label="Classificados por grupo">
            <input
              type="number"
              min={1}
              max={Math.max(1, nl.playersPerGroup - 1)}
              value={nl.qualifyPerGroup}
              onChange={(e) =>
                updateNL({ qualifyPerGroup: Math.max(1, Math.min(nl.playersPerGroup, Number(e.target.value) || 1)) })
              }
              className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Pontos por Vitória">
            <input
              type="number"
              value={nl.winPoints}
              onChange={(e) => updateNL({ winPoints: Number(e.target.value) || 0 })}
              className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </Field>
          <Field label="Pontos por Derrota">
            <input
              type="number"
              value={nl.lossPoints}
              onChange={(e) => updateNL({ lossPoints: Number(e.target.value) || 0 })}
              className="w-full rounded-md bg-input px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={nl.includeRoundOf16}
              onChange={(e) => updateNL({ includeRoundOf16: e.target.checked })}
            />
            <span className="font-pixel text-[10px] text-muted-foreground">Incluir Oitavas de Final</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={nl.includeThirdPlace}
              onChange={(e) => updateNL({ includeThirdPlace: e.target.checked })}
            />
            <span className="font-pixel text-[10px] text-muted-foreground">Disputa de 3º Lugar</span>
          </label>
        </div>
        <p className="text-[10px] text-muted-foreground">
          Alterar quantidade de grupos ou jogadores por grupo reinicia a fase de grupos e o mata-mata.
        </p>
      </section>

      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h3 className="font-pixel text-xs text-cyan-glow">Sorteio dos Grupos</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={drawGroups}
              className="font-pixel text-[10px] px-4 py-2 rounded-md bg-primary/20 text-primary inline-flex items-center gap-2 box-glow"
            >
              <Shuffle size={14} /> Sortear grupos (roleta)
            </button>
            <button
              onClick={() => {
                store.set((s) => ({
                  ...s,
                  nations: {
                    ...s.nations,
                    groups: s.nations.groups.map((g) => ({
                      ...g,
                      playerIds: g.playerIds.map(() => null),
                      matches: generateRoundRobin(g.playerIds.map(() => null)),
                    })),
                    ko: { generated: false, rounds: [], thirdPlace: null },
                  },
                }));
                toast.success("Grupos limpos.");
              }}
              className="font-pixel text-[10px] px-4 py-2 rounded-md bg-secondary text-muted-foreground inline-flex items-center gap-2"
            >
              <Trash2 size={14} /> Limpar grupos
            </button>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="font-pixel text-[10px] text-cyan-glow">
              Participantes da roleta
              <span className="ml-2 text-muted-foreground">
                ({selectedPool.length}/{totalSlots} necessários · {players.length} no ranking)
              </span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={selectAll}
                className="font-pixel text-[9px] px-3 py-1.5 rounded-md bg-secondary text-muted-foreground hover:text-primary"
              >
                Selecionar todos
              </button>
              <button
                onClick={selectNone}
                className="font-pixel text-[9px] px-3 py-1.5 rounded-md bg-secondary text-muted-foreground hover:text-primary"
              >
                Limpar seleção
              </button>
            </div>
          </div>
          {players.length === 0 ? (
            <p className="text-[10px] text-muted-foreground italic">
              Nenhum jogador no ranking. Adicione jogadores na aba Ranking.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-72 overflow-y-auto rounded-md border border-border/40 bg-background/40 p-3">
              {players.map((p) => {
                const checked = selectedIds.has(p.id);
                return (
                  <label
                    key={p.id}
                    className={`flex items-center gap-2 rounded px-2 py-1.5 cursor-pointer transition-colors ${
                      checked
                        ? "bg-primary/20 border border-primary/60"
                        : "bg-background/60 border border-border/40 hover:border-primary/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSel(p.id)}
                      className="shrink-0"
                    />
                    <img
                      src={store.avatar(p)}
                      alt=""
                      className="h-5 w-5 rounded-sm shrink-0"
                      style={{ imageRendering: "pixelated" }}
                    />
                    <span className="font-pixel text-[10px] truncate">{p.name}</span>
                  </label>
                );
              })}
            </div>
          )}
          <p className="text-[10px] text-muted-foreground">
            Apenas os jogadores marcados entram na roleta e são distribuídos entre os grupos.
          </p>
        </div>
      </section>

      {/* Grupos */}
      <div className="space-y-6">
        {nl.groups.map((g) => (
          <GroupAdminCard
            key={g.id}
            group={g}
            players={players}
            byId={byId}
            onName={(name) => setGroupName(g.id, name)}
            onPlayer={(idx, pid) => setGroupPlayer(g.id, idx, pid)}
            onScore={(mid, f, v) => setMatchScore(g.id, mid, f, v)}
            onTiebreak={(mid, w) => setMatchTiebreak(g.id, mid, w)}
          />
        ))}
      </div>

      {/* Mata-mata controls */}
      <section className="rounded-xl bg-card border border-border/60 p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h3 className="font-pixel text-xs text-cyan-glow">Mata-mata</h3>
          <button
            onClick={generateKO}
            className="font-pixel text-[10px] px-4 py-2 rounded-md bg-cyan-glow/20 text-cyan-glow inline-flex items-center gap-2 box-glow"
          >
            <Trophy size={14} /> Gerar / Regerar mata-mata
          </button>
        </div>
        {!nl.ko.generated && (
          <p className="text-xs text-muted-foreground italic">
            Termine a fase de grupos e clique em "Gerar mata-mata" para criar o chaveamento.
          </p>
        )}
        {nl.ko.generated && nl.ko.rounds.map((r, ri) => (
          <div key={r.id} className="space-y-2">
            <h4 className="font-pixel text-[11px] text-primary">{r.name}</h4>
            <div className="grid sm:grid-cols-2 gap-3">
              {r.matches.map((m) => (
                <KOMatchEditor
                  key={m.id}
                  match={m}
                  byId={byId}
                  onScore={(f, v) => setKoScore(ri, m.id, f, v)}
                  onTiebreak={(w) => setKoTiebreak(ri, m.id, w)}
                />
              ))}
            </div>
          </div>
        ))}
        {nl.ko.generated && nl.ko.thirdPlace && (
          <div className="space-y-2">
            <h4 className="font-pixel text-[11px] text-yellow-300 inline-flex items-center gap-2">
              <Trophy size={14} /> Disputa de 3º Lugar
            </h4>
            <KOMatchEditor
              match={nl.ko.thirdPlace}
              byId={byId}
              onScore={(f, v) => setThirdPlaceScore(f, v)}
              onTiebreak={(w) =>
                store.set((s) => ({
                  ...s,
                  nations: {
                    ...s.nations,
                    ko: {
                      ...s.nations.ko,
                      thirdPlace: s.nations.ko.thirdPlace
                        ? { ...s.nations.ko.thirdPlace, tiebreakWinnerId: w }
                        : null,
                    },
                  },
                }))
              }
            />
          </div>
        )}
      </section>

      <RouletteDraw
        open={drawOpen}
        onClose={() => setDrawOpen(false)}
        title="Sorteio dos Grupos — Nations League"
        pool={selectedPool}
        slots={drawSlots}
        onComplete={handleDrawComplete}
      />
    </div>
  );
}

function GroupAdminCard({
  group,
  players,
  byId,
  onName,
  onPlayer,
  onScore,
  onTiebreak,
}: {
  group: NationsGroup;
  players: Player[];
  byId: Map<string, Player>;
  onName: (n: string) => void;
  onPlayer: (idx: number, pid: string | null) => void;
  onScore: (mid: string, field: "homeScore" | "awayScore", value: number) => void;
  onTiebreak: (mid: string, winnerId: string | null) => void;
}) {
  const standings = computeStandings(group);
  return (
    <div className="rounded-xl bg-card border border-border/60 p-5 space-y-4 box-glow">
      <input
        value={group.name}
        onChange={(e) => onName(e.target.value)}
        className="rounded-md bg-input px-2 py-1.5 text-sm font-pixel text-primary outline-none focus:ring-1 focus:ring-primary"
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {group.playerIds.map((pid, i) => (
          <div key={i} className="rounded-md bg-background/40 border border-border/40 p-2">
            <span className="font-pixel text-[10px] text-cyan-glow">Vaga {i + 1}</span>
            <div className="mt-1">
              <PlayerPicker value={pid} onChange={(id) => onPlayer(i, id)} players={players} />
            </div>
          </div>
        ))}
      </div>

      {/* Standings preview */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-muted-foreground border-b border-border/40">
              <th className="text-left font-pixel text-[10px] py-1">#</th>
              <th className="text-left font-pixel text-[10px] py-1">Jogador</th>
              <th className="text-center font-pixel text-[10px] py-1">J</th>
              <th className="text-center font-pixel text-[10px] py-1">V</th>
              <th className="text-center font-pixel text-[10px] py-1">D</th>
              <th className="text-center font-pixel text-[10px] py-1">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((s, i) => {
              const p = s.playerId ? byId.get(s.playerId) : null;
              return (
                <tr key={s.playerId ?? i} className="border-b border-border/20">
                  <td className="py-1 font-pixel text-[10px]">{i + 1}</td>
                  <td className="py-1 truncate">{p?.name ?? "—"}</td>
                  <td className="text-center">{s.played}</td>
                  <td className="text-center text-emerald-300">{s.wins}</td>
                  <td className="text-center text-red-300">{s.losses}</td>
                  <td className="text-center font-pixel text-cyan-glow">{s.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Match editors */}
      <div className="space-y-2">
        {group.matches.map((m) => (
          <GroupMatchEditor
            key={m.id}
            match={m}
            byId={byId}
            onScore={(f, v) => onScore(m.id, f, v)}
            onTiebreak={(w) => onTiebreak(m.id, w)}
          />
        ))}
      </div>
    </div>
  );
}

function GroupMatchEditor({
  match,
  byId,
  onScore,
  onTiebreak,
}: {
  match: NationsMatch;
  byId: Map<string, Player>;
  onScore: (field: "homeScore" | "awayScore", value: number) => void;
  onTiebreak: (winnerId: string | null) => void;
}) {
  const home = match.homeId ? byId.get(match.homeId) : null;
  const away = match.awayId ? byId.get(match.awayId) : null;
  const tie =
    match.homeScore !== undefined &&
    match.awayScore !== undefined &&
    match.homeScore === match.awayScore;
  return (
    <div className="rounded-md bg-background/40 border border-border/40 p-2 space-y-2">
      <div className="grid grid-cols-[1fr_60px_24px_60px_1fr] gap-2 items-center">
        <span className="font-pixel text-[10px] truncate text-right">{home?.name ?? "?"}</span>
        <input
          type="number"
          value={match.homeScore ?? ""}
          onChange={(e) => onScore("homeScore", Number(e.target.value) || 0)}
          className="rounded bg-input px-2 py-1 text-sm font-pixel text-center outline-none focus:ring-1 focus:ring-primary"
        />
        <span className="text-muted-foreground text-center">×</span>
        <input
          type="number"
          value={match.awayScore ?? ""}
          onChange={(e) => onScore("awayScore", Number(e.target.value) || 0)}
          className="rounded bg-input px-2 py-1 text-sm font-pixel text-center outline-none focus:ring-1 focus:ring-primary"
        />
        <span className="font-pixel text-[10px] truncate">{away?.name ?? "?"}</span>
      </div>
      {tie && match.homeId && match.awayId && (
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[10px] text-yellow-300 shrink-0">Desempate:</span>
          <select
            value={match.tiebreakWinnerId ?? ""}
            onChange={(e) => onTiebreak(e.target.value || null)}
            className="flex-1 rounded bg-input px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">— escolher vencedor —</option>
            <option value={match.homeId}>{home?.name}</option>
            <option value={match.awayId}>{away?.name}</option>
          </select>
        </div>
      )}
    </div>
  );
}

function KOMatchEditor({
  match,
  byId,
  onScore,
  onTiebreak,
}: {
  match: NationsMatch;
  byId: Map<string, Player>;
  onScore: (field: "homeScore" | "awayScore", value: number) => void;
  onTiebreak: (winnerId: string | null) => void;
}) {
  return (
    <GroupMatchEditor match={match} byId={byId} onScore={onScore} onTiebreak={onTiebreak} />
  );
}

