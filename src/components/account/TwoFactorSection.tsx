import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Copy, LogOut, ShieldAlert, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { totpCodeSchema } from "@/lib/account/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Enrollment = {
  id: string;
  qrCode: string;
  secret: string;
};

export function TwoFactorSection({ initialEnabled }: { initialEnabled: boolean }) {
  const qc = useQueryClient();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const loadFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error || !data) return;
    const verified = data.totp.find((factor) => factor.status === "verified");
    setEnabled(Boolean(verified));
    setFactorId(verified?.id ?? null);
  };

  useEffect(() => {
    void loadFactors();
  }, []);

  const startEnrollment = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const existing = await supabase.auth.mfa.listFactors();
      const unverified = existing.data?.all.filter((f) => f.status === "unverified") ?? [];
      for (const factor of unverified) {
        await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "CobbleSouls",
      });
      if (error || !data) throw error ?? new Error("Falha ao iniciar 2FA.");
      setEnrollment({ id: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret });
      setCode("");
    } catch {
      toast.error("Não foi possível iniciar a verificação em duas etapas.");
    } finally {
      setBusy(false);
    }
  };

  const verifyEnrollment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!enrollment || busy) return;
    const parsed = totpCodeSchema.safeParse(code);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Código inválido.");
      return;
    }
    setBusy(true);
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId: enrollment.id });
      if (challenge.error || !challenge.data) throw challenge.error ?? new Error("Desafio inválido.");
      const verified = await supabase.auth.mfa.verify({
        factorId: enrollment.id,
        challengeId: challenge.data.id,
        code: parsed.data,
      });
      if (verified.error) throw verified.error;
      setEnrollment(null);
      setCode("");
      await loadFactors();
      await qc.invalidateQueries({ queryKey: ["private-account"] });
      await qc.invalidateQueries({ queryKey: ["auth-user"] });
      toast.success("Verificação em duas etapas ativada.");
    } catch {
      toast.error("Código inválido ou expirado. Confira o horário do seu celular e tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  const disableFactor = async () => {
    if (!factorId || busy) return;
    if (!window.confirm("Desativar a verificação em duas etapas deixará sua conta menos protegida. Deseja continuar?")) {
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      await loadFactors();
      await qc.invalidateQueries({ queryKey: ["private-account"] });
      toast.success("Verificação em duas etapas desativada.");
    } catch {
      toast.error("Não foi possível desativar o 2FA. Tente entrar novamente e repetir.");
    } finally {
      setBusy(false);
    }
  };

  const signOutOtherDevices = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: "others" });
      if (error) throw error;
      toast.success("Todas as outras sessões foram encerradas.");
    } catch {
      toast.error("Não foi possível encerrar as outras sessões.");
    } finally {
      setBusy(false);
    }
  };

  const copySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopiedSecret(true);
      toast.success("Chave copiada.");
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      toast.error("Não foi possível copiar a chave.");
    }
  };

  return (
    <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">Proteção da conta</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Ative a verificação em duas etapas (2FA) com aplicativo autenticador e controle sessões ativas.
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${enabled ? "border-win/40 bg-win/10 text-win" : "border-border bg-surface-deep/60 text-muted-foreground"}`}>
          {enabled ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
          {enabled ? "2FA ativo" : "2FA desativado"}
        </span>
      </div>

      {enrollment ? (
        <form onSubmit={verifyEnrollment} className="rounded-xl border border-cyan-glow/35 bg-surface-deep/60 p-5 space-y-4">
          <p className="text-sm text-foreground">
            Escaneie o QR Code no Google Authenticator, Authy ou 1Password e digite o código de 6 dígitos:
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <img src={enrollment.qrCode} alt="QR Code para aplicativo autenticador" className="h-40 w-40 rounded-lg border border-border/60 p-1" />
            <div className="space-y-3 flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">Ou digite esta chave manualmente no app:</p>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2">
                <code className="flex-1 text-xs text-cyan-glow break-all">{enrollment.secret}</code>
                <Button type="button" size="sm" variant="outline" onClick={() => void copySecret(enrollment.secret)}>
                  {copiedSecret ? <Check size={14} /> : <Copy size={14} />}
                </Button>
              </div>
              <label className="block text-sm">
                Código de 6 dígitos
                <Input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="mt-1.5 max-w-[180px] tracking-widest font-mono"
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy || code.length !== 6}>
              {busy ? "Verificando…" : "Confirmar e ativar 2FA"}
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setEnrollment(null)}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-3">
          {enabled ? (
            <Button type="button" variant="outline" disabled={busy} onClick={() => void disableFactor()}>
              <Smartphone size={15} />
              Desativar 2FA
            </Button>
          ) : (
            <Button type="button" disabled={busy} onClick={() => void startEnrollment()}>
              <Smartphone size={15} />
              Ativar 2FA (App autenticador)
            </Button>
          )}
          <Button type="button" variant="outline" disabled={busy} onClick={() => void signOutOtherDevices()}>
            <LogOut size={15} />
            Desconectar outros dispositivos
          </Button>
        </div>
      )}
    </section>
  );
}