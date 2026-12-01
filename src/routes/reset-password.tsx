import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { passwordSchema } from "@/lib/account/schemas";
import { communityHead } from "@/lib/community/head";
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
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const hashHasRecovery = window.location.hash.includes("type=recovery");
    if (hashHasRecovery) setRecovery(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    void supabase.auth.getSession().then(({ data: sessionData }) => {
      if (sessionData.session && hashHasRecovery) setRecovery(true);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Senha atualizada com sucesso.");
      await navigate({ to: "/conta", replace: true });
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
        ) : !recovery ? (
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
              <Input type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo de 12 caracteres" className="mt-1.5" />
            </label>
            <label className="block text-sm">
              Confirmar nova senha
              <Input type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repita a nova senha" className="mt-1.5" />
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