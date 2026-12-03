import { z } from 'zod';
export const nicknameSchema=z.string().trim().regex(/^[A-Za-z0-9_]{3,16}$/,'Use de 3 a 16 letras, números ou _.');
export const emailSchema=z.string().trim().max(254).email();
export const PASSWORD_MIN_LENGTH = 10;
const UNSAFE_TEXT_RE = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/;
const PRIVATE_HOST_RE = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.|\[)/i;

export function isSafeHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || PRIVATE_HOST_RE.test(host) || host.endsWith('.local') || host.endsWith('.internal')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`)
  .max(128, 'Use no máximo 128 caracteres.')
  .refine((v) => /\p{L}/u.test(v), 'Inclua ao menos uma letra na senha.')
  .refine((v) => /\d/.test(v), 'Inclua ao menos um número na senha.');

export function passwordChecklist(value: string) {
  return {
    minLength: value.length >= PASSWORD_MIN_LENGTH,
    hasLetter: /\p{L}/u.test(value),
    hasNumber: /\d/.test(value),
  };
}

export const totpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Informe o código de 6 dígitos do seu aplicativo autenticador.');

export const profileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .max(60, 'Use no máximo 60 caracteres.')
    .refine((v) => !UNSAFE_TEXT_RE.test(v), 'O nome contém caracteres inválidos.'),
  avatar_url: z.union([
    z.string().trim().max(500).refine(isSafeHttpsUrl, 'Use uma URL HTTPS pública e válida.'),
    z.literal(''),
  ]),
});
export const linkConfirmationSchema=z.object({kind:z.literal('link_confirm'),server_id:z.literal('cobblesouls'),event_id:z.string().uuid(),code:z.string().regex(/^CS-[A-F0-9]{20}$/),player_uuid:z.string().uuid(),nickname:nicknameSchema,identity_mode:z.enum(['online','offline']),player_authenticated:z.literal(true)}).strict();
export function requestStatus(r:{used_at:string|null;cancelled_at:string|null;expires_at:string;attempts:number},now=Date.now()) {if(r.used_at)return 'confirmed';if(r.cancelled_at)return 'cancelled';if(r.attempts>=5)return 'locked';if(Date.parse(r.expires_at)<=now)return 'expired';return 'pending';}
export function authDestination(value:unknown):'/conta'|'/admin'|'/minecraft/link' {return value==='/admin'||value==='/minecraft/link'?value:'/conta';}
