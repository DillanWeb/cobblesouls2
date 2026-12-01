import { createMiddleware } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const requireVerifiedAccount = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { data, error } = await context.supabase.auth.getUser();
    if (error || data.user?.id !== context.userId || !data.user.email_confirmed_at) {
      throw new Error("Acesso restrito a contas com e-mail confirmado.");
    }
    return next();
  });
