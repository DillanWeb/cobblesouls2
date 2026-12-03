import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Lock, MailCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { authDestination, emailSchema, passwordSchema, PASSWORD_MIN_LENGTH, totpCodeSchema } from "@/lib/account/schemas";
import { AUTH_REDIRECT_KEY, saveAuthRedirect, useAccountUser } from "@/lib/account/queries";
import { communityHead } from "@/lib/community/head";
import { TurnstileChallenge } from "@/components/community/TurnstileChallenge";
import { PasswordRequirements } from "@/components/account/PasswordRequirements";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "login" | "signup" | "forgot" | "resend" | "mfa";
const parseMode = (v: unknown): Mode =>
  v === "signup" || v === "forgot" || v === "resend" || v === "mfa" ? v : "login";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: authDestination(search["redirect"]),
    mode: parseMode(search["mode"]),
  }),
  head: () => {
    const h = communityHead("Entrar", "Acesse sua conta CobbleSouls para gerenciar seu perfil e vincular seu Minecraft.");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAccountUser();
  const [mode, setMode] = useState<Mode>(search.mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [challenge, setChallenge] = useState(0);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const changeMode = (next: Mode) => {
    setMode(next);
    setCaptchaToken(null);
    setSentMessage(null);
    setPassword("");
    setConfirm("");
    setMfaCode("");
  };

  useEffect(() => { setMode(search.mode); setCaptchaToken(null); }, [search.mode]);
  useEffect(() => {
    if (user.data) void navigate({ to: search.redirect, replace: true });
  }, [user.data, search.redirect, navigate]);
  useEffect(() => {
    let active = true;
    void supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data, error }) => {
      if (!active || error) return;
      if (data.nextLevel === "aal2" && data.currentLevel !== "aal2") {
        setMode("mfa");
      }
    });
    return () => { active = false; };
  }, []);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !captchaToken) return;
    const inputEmail = emailSchema.safeParse(email);
    if (!inputEmail.success) {
      toast.error("Informe um e-mail válido.");
      return;
    }
    const cleanEmail = inputEmail.data;
    setBusy(true);
    setSentMessage(null);
    try {
      if (mode === "resend") {
        const { error } = await supabase.auth.resend({
          type: "signup",
          email: cleanEmail,
          options: { captchaToken, emailRedirectTo: new URL("/auth", window.location.origin).href },
        });
        if (error) throw error;
        setSentMessage("Solicitação recebida. Se houver um cadastro aguardando confirmação, confira a caixa de entrada e o spam.");
        return;
      }
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          captchaToken,
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error && !["user_not_found", "email_not_confirmed"].includes(error.code ?? "")) throw error;
        setSentMessage("Solicitação recebida. Se a conta estiver apta para recuperação, confira a caixa de entrada e o spam.");
        return;
      }
      if (mode === "signup") {
        const parsed = passwordSchema.safeParse(password);
        if (!parsed.success) {
          toast.error(parsed.error.issues[0]?.message ?? "Senha inválida.");
          return;
        }
        if (password !== confirm) {
          toast.error("As senhas não conferem.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { captchaToken, emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error && !["email_exists", "user_already_exists"].includes(error.code ?? "")) throw error;
        if (data.session) {
          const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
          if (signOutError) throw signOutError;
        }
        setSentMessage("Solicitação recebida. Se houver um cadastro aguardando confirmação, confira a caixa de entrada e o spam.");
        setPassword("");
        setConfirm("");
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password, options: { captchaToken } });
      if (error) throw error;
      if (!data.user?.email_confirmed_at) {
        await supabase.auth.signOut({ scope: "local" });
        toast.error("Confirme seu e-mail antes de acessar sua conta.");
        return;
      }
      setPassword("");
      const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!aal.error && aal.data.nextLevel === "aal2" && aal.data.currentLevel !== "aal2") {
        setMode("mfa");
        return;
      }
      await qc.invalidateQueries({ queryKey: ["auth-user"] });
      await navigate({ to: search.redirect, replace: true });
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? error.code : null;
      if (code === "captcha_failed") {
        toast.error("A verificação foi recusada. Complete o novo desafio.");
      } else if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
        toast.error("Muitas tentativas. Aguarde um pouco antes de tentar novamente.");
      } else if (mode === "login") {
        toast.error("Não foi possível entrar. Confira suas credenciais e se você confirmou o e-mail.");
      } else {
        toast.error("Não foi possível concluir a solicitação por e-mail. Tente novamente mais tarde.");
      }
    } finally {
      setCaptchaToken(null);
      setChallenge((value) => value + 1);
      setBusy(false);
    }
  };

  const handleOAuth = async (provider: "google" | "lovable") => {
    if (busy) return;
    setBusy(true);
    try {
      saveAuthRedirect(search.redirect);
      const res = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (res.error) throw res.error;
      if (res.redirected) return;
      sessionStorage.removeItem(AUTH_REDIRECT_KEY);
      const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!aal.error && aal.data.nextLevel === "aal2" && aal.data.currentLevel !== "aal2") {
        setMode("mfa");
        return;
      }
      await qc.invalidateQueries({ queryKey: ["auth-user"] });
      await navigate({ to: search.redirect, replace: true });
    } catch {
      sessionStorage.removeItem(AUTH_REDIRECT_KEY);
      toast.error("Não foi possível entrar com este provedor.");
    } finally {
      setBusy(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const parsed = totpCodeSchema.safeParse(mfaCode);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Código inválido.");
      return;
    }
    setBusy(true);
    try {
      const factors = await supabase.auth.mfa.listFactors();
      const totp = factors.data?.totp.find((factor) => factor.status === "verified");
      if (factors.error || !totp) {
        await supabase.auth.signOut({ scope: "local" });
        changeMode("login");
        toast.error("Sessão de verificação expirada. Entre novamente.");
        return;
      }
      const challenge = await supabase.auth.mfa.challenge({ factorId: totp.id });
      if (challenge.error || !challenge.data) throw challenge.error ?? new Error("Falha no desafio.");
      const verify = await supabase.auth.mfa.verify({
        factorId: totp.id,
        challengeId: challenge.data.id,
        code: parsed.data,
      });
      if (verify.error) throw verify.error;
      setMfaCode("");
      await qc.invalidateQueries({ queryKey: ["auth-user"] });
      await navigate({ to: search.redirect, replace: true });
    } catch {
      toast.error("Código inválido ou expirado. Tente o próximo código do autenticador.");
    } finally {
      setBusy(false);
    }
  };

  const cancelMfa = async () => {
    setBusy(true);
    try {
      await supabase.auth.signOut({ scope: "local" });
      await qc.cancelQueries();
      qc.clear();
      changeMode("login");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell title="Conta CobbleSouls" eyebrow="Acesso Seguro" subtitle="Entre ou crie sua conta para gerenciar seu perfil no CobbleSouls.">
      <div className="soul-panel mx-auto max-w-md rounded-2xl p-6 sm:p-8 space-y-6">
        {mode !== "mfa" && (
          <div className="flex gap-2 border-b border-border/60 pb-4">
            {([["login", "Entrar"], ["signup", "Criar conta"], ["forgot", "Recuperar"]] as const).map(([v, label]) => (
              <Button key={v} type="button" variant={mode === v || (mode === "resend" && v === "signup") ? "default" : "outline"} size="sm" className="flex-1" disabled={busy} onClick={() => changeMode(v)}>
                {label}
              </Button>
            ))}
          </div>
        )}

        {mode === "mfa" ? (
          <form onSubmit={handleMfaSubmit} className="space-y-4">
            <div className="text-center space-y-2">
              <ShieldCheck className="mx-auto text-cyan-glow" size={32} />
              <h2 className="text-lg font-bold text-foreground">Verificação em duas etapas</h2>
              <p className="text-xs text-muted-foreground">
                Digite o código de 6 dígitos gerado pelo seu aplicativo autenticador.
              </p>
            </div>
            <label className="block text-sm">
              Código do autenticador
              <Input
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="mt-1.5 text-center tracking-widest font-mono text-lg"
              />
            </label>
            <Button type="submit" className="w-full" disabled={busy || mfaCode.length !== 6}>
              <Lock size={15} />
              {busy ? "Verificando…" : "Confirmar código"}
            </Button>
            <Button type="button" variant="ghost" className="w-full" disabled={busy} onClick={() => void cancelMfa()}>
              Cancelar e voltar ao login
            </Button>
          </form>
        ) : sentMessage ? (
          <div role="status" className="rounded-xl border border-cyan-glow/35 bg-primary/10 p-5 text-center space-y-3">
            <MailCheck className="mx-auto text-cyan-glow" size={32} />
            <p className="text-sm text-foreground">{sentMessage}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => changeMode("login")}>
              Ir para o login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <label className="block text-sm">
              E-mail
              <Input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" className="mt-1.5" />
            </label>
            {(mode === "login" || mode === "signup") && (
              <label className="block text-sm">
                Senha
                <Input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? PASSWORD_MIN_LENGTH : 1} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === "signup" ? `Mínimo de ${PASSWORD_MIN_LENGTH} caracteres` : "Sua senha"} className="mt-1.5" />
              </label>
            )}
            {mode === "signup" && (
              <>
                <PasswordRequirements password={password} />
                <label className="block text-sm">
                  Confirmar senha
                  <Input type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repita a senha" className="mt-1.5" />
                </label>
              </>
            )}
            <TurnstileChallenge
              key={mode + ":" + challenge}
              siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
              onToken={setCaptchaToken}
            />
            <Button type="submit" className="w-full" disabled={busy || !captchaToken}>
              <Lock size={15} />
              {busy ? "Processando…" : mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : mode === "resend" ? "Solicitar reenvio" : "Enviar link de recuperação"}
            </Button>
          </form>
        )}

        {(mode === "login" || mode === "signup") && (
          <Button type="button" variant="link" disabled={busy} onClick={() => changeMode("resend")}>
            Reenviar e-mail de confirmação
          </Button>
        )}

        {(mode === "login" || mode === "signup") && (
          <div className="space-y-3 border-t border-border/60 pt-5">
            <p className="text-center text-xs text-muted-foreground">Ou acesse com</p>
            <div className="grid gap-2.5">
              <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={() => void handleOAuth("google")}>
                Continuar com Google
              </Button>
              <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={() => void handleOAuth("lovable")}>
                Continuar com Lovable
              </Button>
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Você pode criar sua conta mesmo sem vincular um personagem Minecraft.
        </p>
      </div>
    </PageShell>
  );
}