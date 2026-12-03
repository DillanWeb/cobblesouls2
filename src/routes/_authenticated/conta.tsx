import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { KeyRound, Link2, LogOut, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { accountOptions, useAccountUser, useSignOut } from "@/lib/account/queries";
import { deleteOwnAccount, saveProfile } from "@/lib/account/account.functions";
import { passwordSchema, PASSWORD_MIN_LENGTH, profileSchema, requestStatus } from "@/lib/account/schemas";
import { communityHead } from "@/lib/community/head";
import { PasswordRequirements } from "@/components/account/PasswordRequirements";
import { TwoFactorSection } from "@/components/account/TwoFactorSection";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const AUDIT_LABELS: Record<string, string> = {
  requested: "Código de vinculação gerado",
  confirmed: "Conta Minecraft vinculada",
  cancelled: "Solicitação cancelada",
  identity_mismatch: "Tentativa recusada por divergência de nick",
  invalid_code: "Tentativa com código inválido ou expirado",
  already_linked: "Tentativa em conta já vinculada",
  admin_disconnected: "Vínculo removido pela administração",
};

const PROVIDER_LABELS: Record<string, string> = {
  email: "E-mail e senha",
  google: "Google",
  lovable: "Lovable",
};

export const Route = createFileRoute("/_authenticated/conta")({
  loader: ({ context }) => context.queryClient.ensureQueryData(accountOptions()),
  head: () => {
    const h = communityHead("Minha Conta", "Gerencie seu perfil e o vínculo da sua conta Minecraft no CobbleSouls.");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
  component: ContaPage,
});

function ContaPage() {
  const { data } = useSuspenseQuery(accountOptions());
  const authUser = useAccountUser();
  const signOut = useSignOut();
  const qc = useQueryClient();
  const updateProfile = useServerFn(saveProfile);
  const deleteAccount = useServerFn(deleteOwnAccount);
  const navigate = useNavigate();
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);

  const handleAccountDeletion = async (event: React.FormEvent) => {
    event.preventDefault();
    if (deleting || deleteConfirmation !== "EXCLUIR") return;
    setDeleting(true);
    setDeleteMessage(null);
    try {
      const result = await deleteAccount({ data: "EXCLUIR" });
      if (result.status === "reauthenticate") {
        setDeleteMessage("Saia e entre novamente por senha ou Google. Depois volte aqui em até cinco minutos.");
        return;
      }
      if (result.status !== "deleted") {
        setDeleteMessage(result.status === "administrator"
          ? "Contas administrativas precisam transferir a função antes da exclusão."
          : "Não foi possível excluir a conta. Tente novamente.");
        return;
      }
      await supabase.auth.signOut({ scope: "local" });
      await qc.cancelQueries();
      qc.clear();
      toast.success("Conta excluída.");
      await navigate({ to: "/", replace: true });
    } catch {
      setDeleteMessage("Não foi possível confirmar a operação. Atualize a página antes de tentar novamente.");
    } finally {
      setDeleting(false);
    }
  };

  const [displayName, setDisplayName] = useState(data.profile.display_name);
  const [avatarUrl, setAvatarUrl] = useState(data.profile.avatar_url ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const email = data.security.email || authUser.data?.email || "";
  const pendingRequest = data.request && requestStatus(data.request) === "pending" ? data.request : null;

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse({ display_name: displayName, avatar_url: avatarUrl });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Verifique os dados do perfil.");
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({ data: parsed.data });
      await qc.invalidateQueries({ queryKey: ["private-account"] });
      toast.success("Perfil atualizado.");
    } catch {
      toast.error("Não foi possível salvar seu perfil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = passwordSchema.safeParse(newPassword);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Senha inválida.");
      return;
    }
    if (!currentPassword) {
      toast.error("Informe sua senha atual.");
      return;
    }
    if (newPassword === currentPassword) {
      toast.error("A nova senha deve ser diferente da senha atual.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("As novas senhas não conferem.");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      } as { password: string; current_password: string });
      if (error) throw error;
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      const revoke = await supabase.auth.signOut({ scope: "others" });
      toast.success(
        revoke.error
          ? "Senha alterada. Recomendamos sair manualmente de outros dispositivos."
          : "Senha alterada e demais dispositivos desconectados.",
      );
    } catch {
      toast.error("Não foi possível alterar a senha. Confira sua senha atual.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <PageShell title={data.profile.display_name || "Minha Conta"} eyebrow="Área Privada" subtitle={email}>
      <div className="space-y-8 max-w-4xl mx-auto">
        <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-foreground">Conta Minecraft</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {data.connection ? "Identidade confirmada pelo servidor CobbleSouls." : "Conecte sua conta Minecraft para acompanhar seu progresso real no CobbleSouls."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/minecraft/link">
                  <Link2 size={15} />
                  {data.connection ? "Ver vinculação" : "Vincular Minecraft"}
                </Link>
              </Button>
              <Button variant="outline" onClick={() => void signOut().catch(() => toast.error("Não foi possível sair."))}>
                <LogOut size={15} />
                Sair
              </Button>
            </div>
          </div>

          {data.connection ? (
            <div className="flex flex-wrap items-center gap-5 rounded-xl border border-border/70 bg-surface-deep/50 p-5">
              <img src={`https://crafthead.net/helm/${encodeURIComponent(data.connection.nickname)}/64`} alt={data.connection.nickname} className="h-16 w-16 rounded-lg border border-primary/30" />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold text-foreground">{data.connection.nickname}</span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-win/40 bg-win/10 px-2 py-0.5 text-xs font-semibold text-win">
                    <ShieldCheck size={13} /> VERIFICADO
                  </span>
                </div>
                <p className="text-xs text-muted-foreground break-all">UUID: {data.connection.player_uuid}</p>
                <p className="text-xs text-muted-foreground">
                  Servidor: {data.connection.server_id} · Vinculado em {new Date(data.connection.linked_at).toLocaleString("pt-BR")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {data.connection.identity_mode === "offline"
                    ? "Modo offline: identidade verificada dentro deste servidor (não comprova propriedade de conta Microsoft)."
                    : "Modo online: identidade confirmada pelo servidor."}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border/70 bg-surface-deep/50 p-5 space-y-2 text-sm text-muted-foreground">
              {pendingRequest ? (
                <p>
                  Há uma solicitação aguardando confirmação no servidor para <strong className="text-foreground">{pendingRequest.requested_nickname}</strong> até {new Date(pendingRequest.expires_at).toLocaleTimeString("pt-BR")}.
                </p>
              ) : (
                <p>Nenhuma conta Minecraft vinculada. Estatísticas e conquistas só aparecem após confirmação real pelo mod.</p>
              )}
              {!data.integrationConfigured && (
                <p className="text-xs text-cyan-glow">Conexão do mod pendente: a confirmação no servidor ficará ativa assim que o mod CobbleSouls for conectado.</p>
              )}
            </div>
          )}
        </section>

        <div className="grid gap-8 md:grid-cols-2">
          <section className="soul-panel rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground">Perfil básico</h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <label className="block text-sm">
                Nome de exibição
                <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} placeholder="Como prefere aparecer na sua conta" className="mt-1.5" />
              </label>
              <label className="block text-sm">
                URL do avatar (HTTPS opcional)
                <Input type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} maxLength={500} placeholder="https://..." className="mt-1.5" />
              </label>
              <Button type="submit" disabled={savingProfile}>
                <Save size={15} />
                {savingProfile ? "Salvando…" : "Salvar perfil"}
              </Button>
            </form>
          </section>

          <section className="soul-panel rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground">Alterar senha</h2>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <label className="block text-sm">
                Senha atual
                <Input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1.5" />
              </label>
              <label className="block text-sm">
                Nova senha
                <Input type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={128} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder={`Mínimo de ${PASSWORD_MIN_LENGTH} caracteres`} className="mt-1.5" />
              </label>
              <PasswordRequirements password={newPassword} />
              <label className="block text-sm">
                Confirmar nova senha
                <Input type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={128} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1.5" />
              </label>
              <Button type="submit" variant="outline" disabled={savingPassword}>
                <KeyRound size={15} />
                {savingPassword ? "Atualizando…" : "Atualizar senha"}
              </Button>
            </form>
          </section>
        </div>

        <TwoFactorSection initialEnabled={data.security.hasMfa} />

        <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-foreground">Resumo de segurança</h2>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">E-mail verificado</dt>
              <dd className="font-medium text-foreground mt-1 break-all">{email || "Confirmado"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Métodos de acesso</dt>
              <dd className="font-medium text-foreground mt-1">
                {data.security.providers.length
                  ? data.security.providers.map((p) => PROVIDER_LABELS[p] ?? p).join(", ")
                  : "E-mail e senha"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Último acesso</dt>
              <dd className="font-medium text-foreground mt-1">
                {data.security.lastSignInAt
                  ? new Date(data.security.lastSignInAt).toLocaleString("pt-BR")
                  : "Sessão atual"}
              </dd>
            </div>
          </dl>
          {data.audit.length > 0 && (
            <div className="border-t border-border/60 pt-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Atividade recente de vinculação</h3>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {data.audit.map((item) => (
                  <li key={item.id} className="flex flex-wrap justify-between gap-2">
                    <span>{AUDIT_LABELS[item.action] ?? item.action}</span>
                    <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString("pt-BR")}</time>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="soul-panel rounded-2xl border border-loss/40 p-6 space-y-4">
          <h2 className="text-lg font-bold">Excluir conta</h2>
          <p className="text-sm text-muted-foreground">
            Exclui permanentemente seu acesso, perfil do site e vínculo Minecraft.
            Todo conteúdo público de gameplay segue as preferências configuradas no jogo.
          </p>
          <form className="space-y-4" onSubmit={handleAccountDeletion}>
            <label className="block text-sm">
              Digite EXCLUIR para confirmar
              <Input className="mt-1.5 max-w-xs" autoComplete="off" maxLength={7}
                value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} />
            </label>
            <Button type="submit" variant="destructive" disabled={deleting || deleteConfirmation !== "EXCLUIR"}>
              {deleting ? "Excluindo…" : "Excluir minha conta"}
            </Button>
            {deleteMessage && <p role="alert" className="text-sm text-muted-foreground">{deleteMessage}</p>}
          </form>
        </section>
      </div>
    </PageShell>
  );
}