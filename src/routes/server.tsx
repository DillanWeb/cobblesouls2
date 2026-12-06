import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageShell } from "@/components/PageShell";
import { getServerStatus } from "@/lib/community/server-status";
import { communityHead } from "@/lib/community/head";

export const Route = createFileRoute("/server")({
  component: ServerStatusPage,
  head: () => communityHead("Status do servidor", "Disponibilidade e último sinal do servidor Minecraft CobbleSouls."),
});

function ServerStatusPage() {
  const { data, dataUpdatedAt, isPending, isError } = useQuery({
    queryKey: ["minecraft-server-status"],
    queryFn: () => getServerStatus(),
    refetchInterval: 15_000,
    retry: false,
  });

  const fresh = !isError && data && dataUpdatedAt - Date.parse(data.observed_at) < 120_000;
  const status = isPending
    ? "Consultando o servidor…"
    : fresh
      ? data.online
        ? "Servidor online"
        : "Servidor offline"
      : "Status do servidor indisponível";

  return (
    <PageShell title="Status do servidor">
      <section className="mx-auto max-w-2xl rounded-lg border border-primary/20 bg-card p-6">
        <h2 role="status" className="text-xl font-semibold">
          {status}
        </h2>
        {data && (
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Último sinal</dt>
              <dd>
                <time dateTime={data.observed_at}>
                  {new Date(data.observed_at).toLocaleString("pt-BR", {
                    timeZone: "America/Sao_Paulo",
                  })}
                </time>
              </dd>
            </div>
            {fresh && data.online_players !== null && (
              <div>
                <dt className="text-muted-foreground">Jogadores online</dt>
                <dd>{data.online_players}{data.max_players !== null ? ` / ${data.max_players}` : ''}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">Minecraft</dt>
              <dd>{data.minecraft_version}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Mod CobbleSouls</dt>
              <dd>{data.mod_version}</dd>
            </div>
          </dl>
        )}
        {!isPending && !data && (
          <p className="mt-2 text-muted-foreground">Aguardando um sinal do mod CobbleSouls.</p>
        )}
      </section>
    </PageShell>
  );
}
