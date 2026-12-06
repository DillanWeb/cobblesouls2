import { describe, expect, it } from "vitest";
import { heartbeatSchema } from "./server-status";

const heartbeat = {
  kind: "heartbeat",
  server_id: "cobblesouls",
  observed_at: "2026-11-30T20:00:00Z",
  online: true,
  minecraft_version: "1.21.1",
  mod_version: "0.1.0",
};

describe("Minecraft server heartbeat", () => {
  it('accepts the actual maximum player count and rejects negative capacity', () => {
    expect(heartbeatSchema.parse({ ...heartbeat, max_players: 100 }).max_players).toBe(100);
    expect(heartbeatSchema.safeParse({ ...heartbeat, max_players: -1 }).success).toBe(false);
  });
  it("preserves an unknown player count separately from zero", () => {
    expect(heartbeatSchema.parse(heartbeat).online_players).toBeNull();
    expect(heartbeatSchema.parse({ ...heartbeat, online_players: 0 }).online_players).toBe(0);
  });

  it("rejects an offline server reporting connected players", () => {
    expect(
      heartbeatSchema.safeParse({ ...heartbeat, online: false, online_players: 1 }).success,
    ).toBe(false);
  });

  it("rejects heartbeats for an unconfigured server", () => {
    expect(heartbeatSchema.safeParse({ ...heartbeat, server_id: "other" }).success).toBe(false);
  });
});
