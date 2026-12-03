import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { authDestination } from "@/lib/account/schemas";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user?.email_confirmed_at) {
      throw redirect({
        to: "/auth",
        search: { redirect: authDestination(location.pathname), mode: "login" },
      });
    }
    const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (!aal.error && aal.data.nextLevel === "aal2" && aal.data.currentLevel !== "aal2") {
      throw redirect({
        to: "/auth",
        search: { redirect: authDestination(location.pathname), mode: "mfa" },
      });
    }
  },
  component: Outlet,
});
