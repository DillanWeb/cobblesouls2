import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";
import { consumeAuthRedirect } from "@/lib/account/queries";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="soul-panel max-w-md rounded-2xl p-8 text-center">
        <h1 className="font-pixel text-5xl text-cyan-glow text-glow">404</h1>
        <h2 className="mt-4 text-xl font-bold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Este portal não existe ou foi movido para outra dimensão.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="soul-btn-primary inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            Voltar ao Início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="soul-panel max-w-md rounded-2xl p-8 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Não foi possível carregar esta página
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Algo deu errado por aqui. Você pode tentar novamente ou voltar ao início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="soul-btn-primary inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="soul-btn-ghost inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold"
          >
            Voltar ao Início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CobbleSouls — Servidor Brasileiro de Cobblemon" },
      { name: "description", content: "Entre no universo CobbleSouls: servidor brasileiro de Cobblemon com Pokédex, jogadores, conquistas e modpack oficial." },
      { property: "og:title", content: "CobbleSouls — Servidor Brasileiro de Cobblemon" },
      { property: "og:description", content: "Servidor brasileiro de Cobblemon com Pokédex, jogadores, conquistas e modpack oficial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "CobbleSouls — Servidor Brasileiro de Cobblemon" },
      { name: "twitter:description", content: "Servidor brasileiro de Cobblemon com Pokédex, jogadores, conquistas e modpack oficial." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Outfit:wght@400;500;600;700&family=Press+Start+2P&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="stars-bg" aria-hidden />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    let userId: string | undefined;
    let pending: ReturnType<typeof setTimeout> | undefined;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "USER_UPDATED") {
        void queryClient.invalidateQueries({ queryKey: ["auth-user"] });
        return;
      }

      const nextUserId = session?.user.id;
      if (event !== "SIGNED_OUT" && nextUserId === userId) return;
      userId = nextUserId;
      queryClient.removeQueries({ predicate: ({ queryKey: [key] }) =>
        key === "private-account" || key === "achievement-holders" ||
        (typeof key === "string" && key.startsWith("admin-")),
      });
      queryClient.setQueryData(["auth-user"], null);
      clearTimeout(pending);
      pending = setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: ["auth-user"] });
        void router.invalidate();
        if (session?.user.email_confirmed_at) {
          const target = consumeAuthRedirect();
          if (target && router.state.location.pathname !== target) {
            void router.navigate({ to: target, replace: true });
          }
        }
      }, 0);
    });
    return () => {
      clearTimeout(pending);
      data.subscription.unsubscribe();
    };
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex-1 animate-page-enter">
          <Outlet />
        </div>
        <Footer />
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}
