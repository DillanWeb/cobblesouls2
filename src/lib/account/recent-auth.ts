import { z } from "zod";

const authenticationMethods = z.array(
  z.object({
    method: z.string(),
    timestamp: z.number().int(),
  }),
);

export function canDeleteAccount(amr: unknown, nowSeconds = Math.floor(Date.now() / 1000)) {
  const methods = authenticationMethods.safeParse(amr);
  return (
    methods.success &&
    methods.data.some(
      ({ method, timestamp }) =>
        (method === "password" || method === "oauth") &&
        timestamp <= nowSeconds &&
        nowSeconds - timestamp <= 300,
    )
  );
}
