import { createMiddleware } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const requireVerifiedAccount = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { data, error } = await context.supabase.auth.getUser();
    if (error || data.user?.id !== context.userId || !data.user.email_confirmed_at) {
      throw new Error("Acesso restrito a contas com e-mail confirmado.");
    }
    const hasVerifiedMfa = Boolean(data.user.factors?.some((factor) => factor.status === "verified"));
    if (hasVerifiedMfa && context.claims.aal !== "aal2") {
      throw new Error("Verificação em duas etapas obrigatória.");
    }
    const secondStep = await context.supabase.rpc('session_2fa_satisfied');
    if (secondStep.error || secondStep.data !== true) {
      throw new Error('Verificação em duas etapas obrigatória.');
    }
    return next({
      context: {
        verifiedUser: data.user,
        hasVerifiedMfa,
      },
    });
  });
