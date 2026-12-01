import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Lock, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { authDestination, emailSchema, passwordSchema, PASSWORD_MIN_LENGTH } from "@/lib/account/schemas";
import { useAccountUser } from "@/lib/account/queries";
import { communityHead } from "@/lib/community/head";
import { TurnstileChallenge } from "@/components/community/TurnstileChallenge";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "login" | "signup" | "forgot" | "resend";
const parseMode = (v: unknown): Mode => (v === "signup" || v === "forgot" || v === "resend" ? v : "login");
const REDIRECT_KEY = "cobblesouls_auth_redirect";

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
  };

  useEffect(() => { setMode(search.mode); setCaptchaToken(null); }, [search.mode]);
  useEffect(() => {
    if (user.data) void navigate({ to: search.redirect, replace: true });
  }, [user.data, search.redirect, navigate]);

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
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password, options: { captchaToken } });
      if (error) throw error;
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
      sessionStorage.setItem(REDIRECT_KEY, search.redirect);
      const res = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (res.error) throw res.error;
      if (res.redirected) return;
      sessionStorage.removeItem(REDIRECT_KEY);
      await qc.invalidateQueries({ queryKey: ["auth-user"] });
      await navigate({ to: search.redirect, replace: true });
    } catch {
      sessionStorage.removeItem(REDIRECT_KEY);
      toast.error("Não foi possível entrar com este provedor.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell title="Conta CobbleSouls" eyebrow="Acesso Seguro" subtitle="Entre ou crie sua conta para gerenciar seu perfil no CobbleSouls.">
      <div className="soul-panel mx-auto max-w-md rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex gap-2 border-b border-border/60 pb-4">
          {([["login", "Entrar"], ["signup", "Criar conta"], ["forgot", "Recuperar"]] as const).map(([v, label]) => (
            <Button key={v} type="button" variant={mode === v || (mode === "resend" && v === "signup") ? "default" : "outline"} size="sm" className="flex-1" disabled={busy} onClick={() => changeMode(v)}>
              {label}
            </Button>
          ))}
        </div>

        {sentMessage ? (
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
              <label className="block text-sm">
                Confirmar senha
                <Input type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repita a senha" className="mt-1.5" />
              </label>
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