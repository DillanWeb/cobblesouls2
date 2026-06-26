import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { store, type Player } from "@/lib/store";

export type RouletteSlot = {
  key: string;
  label: string; // e.g. "Grupo A — Vaga 1"
};

export function RouletteDraw({
  open,
  onClose,
  title,
  pool,
  slots,
  onComplete,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  pool: Player[];
  slots: RouletteSlot[];
  onComplete: (assignments: Record<string, string | null>) => void;
}) {
  const [running, setRunning] = useState(false);
  const [revealIdx, setRevealIdx] = useState(0);
  const [tickPlayer, setTickPlayer] = useState<Player | null>(null);
  const [results, setResults] = useState<Record<string, string | null>>({});
  const finalRef = useRef<Record<string, string | null>>({});

  useEffect(() => {
    if (!open) {
      setRunning(false);
      setRevealIdx(0);
      setResults({});
      finalRef.current = {};
      setTickPlayer(null);
    }
  }, [open]);

  if (!open) return null;

  const canRun = pool.length >= slots.length && slots.length > 0;

  const start = async () => {
    if (!canRun || running) return;
    setRunning(true);
    setResults({});
    finalRef.current = {};
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const assignment: Record<string, string | null> = {};
    for (let i = 0; i < slots.length; i++) {
      setRevealIdx(i);
      const winner = shuffled[i] ?? null;
      // spin
      const spinMs = 900;
      const tickMs = 70;
      const ticks = Math.floor(spinMs / tickMs);
      for (let t = 0; t < ticks; t++) {
        const rand = pool[Math.floor(Math.random() * pool.length)];
        setTickPlayer(rand ?? null);
        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, tickMs));
      }
      setTickPlayer(winner);
      assignment[slots[i].key] = winner?.id ?? null;
      setResults({ ...assignment });
      finalRef.current = { ...assignment };
      // small settle pause
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 250));
    }
    setRunning(false);
  };

  const confirm = () => {
    onComplete(finalRef.current);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
      onClick={() => !running && onClose()}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-card border border-primary/40 box-glow p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-sm text-cyan-glow text-glow inline-flex items-center gap-2">
            <Sparkles size={18} /> {title}
          </h3>
          <button
            onClick={onClose}
            disabled={running}
            className="text-muted-foreground hover:text-primary disabled:opacity-40"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {!canRun && (
          <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/40 rounded-md px-3 py-2">
            Jogadores insuficientes no ranking. Necessário {slots.length}, disponível {pool.length}.
          </p>
        )}

        {/* Roleta atual */}
        <div className="rounded-lg border border-border/60 bg-background/50 p-6 text-center min-h-[140px] flex flex-col items-center justify-center gap-2">
          {running ? (
            <>
              <span className="font-pixel text-[10px] text-cyan-glow">
                Sorteando: {slots[revealIdx]?.label}
              </span>
              {tickPlayer ? (
                <div className="flex flex-col items-center gap-2 animate-pulse">
                  <img
                    src={store.avatar(tickPlayer)}
                    alt=""
                    className="h-16 w-16 rounded-sm"
                    style={{ imageRendering: "pixelated" }}
                  />
                  <span className="font-pixel text-sm text-primary text-glow">
                    {tickPlayer.name}
                  </span>
                </div>
              ) : (
                <span className="font-pixel text-xs text-muted-foreground">...</span>
              )}
            </>
          ) : (
            <>
              <span className="font-pixel text-[10px] text-muted-foreground">
                {Object.keys(results).length === slots.length
                  ? "Sorteio concluído!"
                  : "Pronto para sortear"}
              </span>
              <span className="text-xs text-muted-foreground">
                {pool.length} jogadores no ranking · {slots.length} vagas
              </span>
            </>
          )}
        </div>

        {/* Resultado */}
        <div className="max-h-64 overflow-y-auto space-y-1">
          {slots.map((s, i) => {
            const pid = results[s.key];
            const player = pid ? pool.find((p) => p.id === pid) : null;
            const isActive = running && i === revealIdx;
            return (
              <div
                key={s.key}
                className={`flex items-center gap-3 rounded px-3 py-2 text-xs ${
                  isActive
                    ? "bg-primary/20 border border-primary/60"
                    : player
                      ? "bg-emerald-500/10 border border-emerald-500/30"
                      : "bg-background/40 border border-border/40"
                }`}
              >
                <span className="font-pixel text-[10px] text-cyan-glow w-40 shrink-0 truncate">
                  {s.label}
                </span>
                {player ? (
                  <span className="inline-flex items-center gap-2 flex-1 truncate">
                    <img
                      src={store.avatar(player)}
                      alt=""
                      className="h-5 w-5 rounded-sm"
                      style={{ imageRendering: "pixelated" }}
                    />
                    <span className="font-pixel text-[10px] text-foreground truncate">
                      {player.name}
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground italic">
                    {isActive ? "girando..." : "—"}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={running}
            className="font-pixel text-[10px] px-4 py-2 rounded-md bg-secondary text-muted-foreground disabled:opacity-40"
          >
            Cancelar
          </button>
          {Object.keys(results).length < slots.length ? (
            <button
              onClick={start}
              disabled={!canRun || running}
              className="font-pixel text-[10px] px-4 py-2 rounded-md bg-primary text-primary-foreground btn-glow disabled:opacity-40"
            >
              {running ? "Sorteando..." : "Girar Roleta"}
            </button>
          ) : (
            <button
              onClick={confirm}
              className="font-pixel text-[10px] px-4 py-2 rounded-md bg-cyan-glow/30 text-cyan-glow btn-glow"
            >
              Confirmar Sorteio
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
