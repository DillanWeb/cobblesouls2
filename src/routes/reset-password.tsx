import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { passwordSchema, PASSWORD_MIN_LENGTH } from "@/lib/account/schemas";
import { communityHead } from "@/lib/community/head";
import { PasswordRequirements } from "@/components/account/PasswordRequirements";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => {
    const h = communityHead("Redefinir senha", "Defina uma nova senha para sua conta CobbleSouls.");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [recoveryUserId, setRecoveryUserId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session?.user.email_confirmed_at) {
        setRecoveryUserId(session.user.id);
      }
      if (event === "SIGNED_OUT") setRecoveryUserId(null);
      if (event === "INITIAL_SESSION" || event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryUserId || busy) return;
    const parsed = passwordSchema.safeParse(password);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Senha inválida.");
      return;
    }
    if (password !== confirm) {
      toast.error("As senhas não conferem.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: sessionError } = await supabase.auth.getUser();
      if (sessionError || data.user?.id !== recoveryUserId || !data.user.email_confirmed_at) {
        setRecoveryUserId(null);
        throw new Error("Sessão de recuperação inválida.");
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirm("");
      setRecoveryUserId(null);
      const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
      if (signOutError) {
        toast.error("Senha alterada. Não foi possível encerrar as sessões pelo site.");
        return;
      }
      toast.success("Senha alterada. Entre novamente com a nova senha.");
      await navigate({ to: "/auth", search: { redirect: "/conta", mode: "login" }, replace: true });
    } catch {
      toast.error("Não foi possível atualizar a senha. Solicite um novo link.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell title="Redefinir senha" eyebrow="Segurança">
      <div className="soul-panel mx-auto max-w-md rounded-2xl p-6 sm:p-8 space-y-5">
        {!ready ? (
          <p role="status" className="text-center text-sm text-muted-foreground">Verificando link de recuperação…</p>
        ) : !recoveryUserId ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Este link de recuperação não é válido ou já expirou. Solicite um novo link na tela de acesso.
            </p>
            <Button asChild variant="outline">
              <Link to="/auth" search={{ redirect: "/conta", mode: "forgot" }}>Solicitar novo link</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm">
              Nova senha
              <Input type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={`Mínimo de ${PASSWORD_MIN_LENGTH} caracteres`} className="mt-1.5" />
            </label>
            <PasswordRequirements password={password} />
            <label className="block text-sm">
              Confirmar nova senha
              <Input type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repita a nova senha" className="mt-1.5" />
            </label>
            <Button type="submit" className="w-full" disabled={busy}>
              <KeyRound size={15} />
              {busy ? "Salvando…" : "Atualizar senha"}
            </Button>
          </form>
        )}
      </div>
    </PageShell>
  );
}