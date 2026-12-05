import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { requireVerifiedAccount } from './verified-account';
import { canDeleteAccount } from './recent-auth';

export const claimMinecraftCode = createServerFn({ method: 'POST' })
  .middleware([requireVerifiedAccount])
  .inputValidator((value: unknown) => z.string().trim().toUpperCase().regex(/^CS-[A-F0-9]{20}$/).parse(value))
  .handler(async ({ data, context }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.rpc('server_claim_minecraft_link_code', { p_user_id: context.userId, p_code_hash: hash });
    if (result.error) throw new Error('Não foi possível confirmar a vinculação.');
    return z.object({ status: z.enum(['confirmed', 'already_linked', 'invalid_code', 'rate_limited']) }).parse(result.data);
  });

export const unlinkOwnMinecraft = createServerFn({ method: 'POST' })
  .middleware([requireVerifiedAccount])
  .inputValidator((value: unknown) => z.literal('DESVINCULAR').parse(value))
  .handler(async ({ context }) => {
    setResponseHeader('Cache-Control', 'no-store');
    if (!canDeleteAccount(context.claims.amr)) return { status: 'reauthenticate' } as const;
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.rpc('server_user_disconnect_minecraft', { p_user_id: context.userId });
    if (result.error) throw new Error('Não foi possível desvincular.');
    return { status: result.data ? 'unlinked' : 'not_linked' } as const;
  });