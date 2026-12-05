import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Clock, Copy, Link2, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { accountOptions } from "@/lib/account/queries";
import { cancelLink, requestLink } from "@/lib/account/account.functions";
import { nicknameSchema, requestStatus } from "@/lib/account/schemas";
import { communityHead } from "@/lib/community/head";
import { useStore } from "@/lib/store";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IngameLinkSection } from "@/components/account/IngameLinkSection";

export const Route = createFileRoute("/_authenticated/minecraft/link")({
  loader: ({ context }) => context.queryClient.ensureQueryData(accountOptions()),
  head: () => {
    const h = communityHead("Vincular Minecraft", "Gere um código temporário para confirmar sua identidade no servidor CobbleSouls.");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
  component: MinecraftLinkPage,
});

function formatRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(total / 60);
  const sec = total % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function MinecraftLinkPage() {
  const { data } = useSuspenseQuery(accountOptions());
  const qc = useQueryClient();
  const generate = useServerFn(requestLink);
  const cancel = useServerFn(cancelLink);
  const { settings } = useStore();
  const serverIp = settings.serverIp || "play.cobblesouls.com.br";

  const [nickname, setNickname] = useState(data.request?.requested_nickname ?? "");
  const [generated, setGenerated] = useState<{ id: string; code: string } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const status = data.request ? requestStatus(data.request, now) : null;
  const isPending = status === "pending";
  const activeCode = generated && data.request && generated.id === data.request.id && isPending ? generated.code : null;

  useEffect(() => {
    if (!isPending) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(() => void qc.invalidateQueries({ queryKey: ["private-account"] }), 5000);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
    };
  }, [isPending, qc]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = nicknameSchema.safeParse(nickname);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Nickname inválido.");
      return;
    }
    setBusy(true);
    try {
      const res = await generate({ data: parsed.data });
      if ("error" in res) {
        toast.error(
          res.error === "rate_limited"
            ? "Limite atingido: aguarde alguns minutos antes de gerar outro código."
            : "Sua conta já possui um Minecraft vinculado.",
        );
        return;
      }
      setGenerated({ id: res.id, code: res.code });
      setNow(Date.now());
      await qc.invalidateQueries({ queryKey: ["private-account"] });
      toast.success("Código temporário gerado com validade de 10 minutos.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível gerar o código.");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!data.request) return;
    setBusy(true);
    try {
      await cancel({ data: data.request.id });
      setGenerated(null);
      await qc.invalidateQueries({ queryKey: ["private-account"] });
      toast.success("Solicitação cancelada.");
    } catch {
      toast.error("Não foi possível cancelar a solicitação.");
    } finally {
      setBusy(false);
    }
  };

  const copyCommand = async (code: string) => {
    try {
      await navigator.clipboard.writeText(`/cobblesouls link ${code}`);
      setCopied(true);
      toast.success("Comando copiado!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o comando.");
    }
  };

  return (
    <PageShell title="Vincular Minecraft" eyebrow="Verificação no Servidor" subtitle="A vinculação só é concluída quando o mod CobbleSouls confirma sua identidade dentro do servidor.">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link to="/conta" className="inline-flex items-center gap-2 text-sm text-cyan-glow hover:underline">
          <ArrowLeft size={15} /> Voltar para Minha Conta
        </Link>

        {!data.integrationConfigured && (
          <div role="status" className="rounded-xl border border-cyan-glow/35 bg-primary/10 p-4 text-sm text-foreground">
            <strong>Conexão com o servidor pendente:</strong> o site já gera e controla os códigos com segurança, mas a confirmação automática só funcionará após instalar o mod CobbleSouls no servidor e configurar o segredo privado.
          </div>
        )}

        <IngameLinkSection linked={Boolean(data.connection)} />

        {data.connection ? (
          <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-win font-semibold text-sm">
              <ShieldCheck size={18} /> Conta Minecraft vinculada com sucesso
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <img src={`https://crafthead.net/helm/${encodeURIComponent(data.connection.nickname)}/64`} alt={data.connection.nickname} className="h-16 w-16 rounded-lg border border-primary/30" />
              <div className="space-y-1 min-w-0 flex-1">
                <h2 className="text-xl font-bold text-foreground">{data.connection.nickname}</h2>
                <p className="text-xs text-muted-foreground break-all">UUID: {data.connection.player_uuid}</p>
                <p className="text-xs text-muted-foreground">
                  Servidor: {data.connection.server_id} · Vinculado em {new Date(data.connection.linked_at).toLocaleString("pt-BR")}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {data.connection.identity_mode === "offline"
                ? "Vinculado em modo offline: prova posse da identidade neste servidor, sem comprovar conta Microsoft."
                : "Vinculado em modo online."}
            </p>
          </section>
        ) : (
          <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
              <li>Informe seu nickname exato no Minecraft Java (3 a 16 caracteres).</li>
              <li>Gere um código temporário válido por 10 minutos e uso único.</li>
              <li>Entre no servidor <strong className="text-foreground">{serverIp}</strong> e autentique sua sessão.</li>
              <li>Execute o comando <code className="text-cyan-glow">/cobblesouls link SEU-CODIGO</code> no chat.</li>
            </ol>

            <form onSubmit={handleGenerate} className="space-y-4 border-t border-border/60 pt-5">
              <label className="block text-sm">
                Nickname Minecraft
                <Input value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={16} required placeholder="Ex: Player_01" className="mt-1.5" />
              </label>
              <Button type="submit" disabled={busy}>
                <Link2 size={15} />
                {busy ? "Gerando…" : isPending ? "Substituir por novo código" : "Gerar código de vinculação"}
              </Button>
            </form>

            {data.request && (
              <div className="rounded-xl border border-border/70 bg-surface-deep/60 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    Status:{" "}
                    {{
                      pending: "Aguardando confirmação no servidor",
                      expired: "Código expirado",
                      locked: "Tentativas esgotadas",
                      cancelled: "Cancelado",
                      confirmed: "Verificado",
                    }[status ?? "expired"]}
                  </span>
                  {isPending && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-glow">
                      <Clock size={14} /> {formatRemaining(Date.parse(data.request.expires_at) - now)}
                    </span>
                  )}
                </div>

                {activeCode ? (
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground">Execute este comando no chat do servidor:</p>
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-cyan-glow/35 bg-background/70 px-3 py-2.5">
                      <code className="flex-1 text-xs sm:text-sm text-cyan-glow break-all">/cobblesouls link {activeCode}</code>
                      <Button type="button" size="sm" variant="outline" onClick={() => void copyCommand(activeCode)}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? "Copiado" : "Copiar"}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Por segurança, o código é exibido apenas uma vez e nunca é salvo em texto puro no banco.
                    </p>
                  </div>
                ) : isPending ? (
                  <p className="text-xs text-muted-foreground">
                    Há um código ativo para <strong className="text-foreground">{data.request.requested_nickname}</strong>. Por segurança ele não é reexibido após recarregar a página; se precisar, cancele ou gere um novo código.
                  </p>
                ) : null}

                {isPending && (
                  <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void handleCancel()}>
                    <XCircle size={14} /> Cancelar solicitação
                  </Button>
                )}
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Funciona para Minecraft original e alternativo (offline-mode), sem solicitar senha ou login Microsoft. Digitar um nickname nunca vincula a conta sozinho.
            </p>
          </section>
        )}
      </div>
    </PageShell>
  );
}