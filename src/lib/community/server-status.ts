import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export interface ServerHeartbeatStatus {
  observed_at: string;
  online: boolean;
  online_players: number | null;
  minecraft_version: string;
  mod_version: string;
  max_players: number | null;
}

export const heartbeatSchema = z
  .object({
    kind: z.literal("heartbeat"),
    server_id: z.literal("cobblesouls"),
    observed_at: z.string().datetime({ offset: true }),
    online: z.boolean(),
    online_players: z.number().int().min(0).max(100000).nullable().default(null),
    minecraft_version: z.string().trim().min(1).max(80),
    mod_version: z.string().trim().min(1).max(80),
    max_players: z.number().int().min(0).max(100000).nullable().default(null),
  })
  .strict()
  .refine((value) => value.online || !value.online_players, {
    path: ["online_players"],
    message: "Um servidor offline não pode ter jogadores conectados.",
  });

export const getServerStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("minecraft_server_heartbeat")
    .select("observed_at,online,online_players,max_players,minecraft_version,mod_version")
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("[minecraft-status]", { code: error.code });
    return null;
  }

  return data satisfies ServerHeartbeatStatus | null;
});
