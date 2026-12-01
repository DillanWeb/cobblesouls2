import { describe, expect, it } from "vitest";
import { canDeleteAccount } from "./recent-auth";

describe("recent authentication for account deletion", () => {
  it("allows recent password or OAuth authentication", () => {
    expect(canDeleteAccount([{ method: "password", timestamp: 700 }], 1000)).toBe(true);
    expect(canDeleteAccount([{ method: "oauth", timestamp: 999 }], 1000)).toBe(true);
  });

  it("refuses stale, future, recovery, and unverified authentication claims", () => {
    for (const amr of [
      [{ method: "password", timestamp: 699 }],
      [{ method: "oauth", timestamp: 1001 }],
      [{ method: "otp", timestamp: 999 }],
      ["password"],
      undefined,
    ])
      expect(canDeleteAccount(amr, 1000)).toBe(false);
  });
});
