import { z } from 'zod';
export const nicknameSchema=z.string().trim().regex(/^[A-Za-z0-9_]{3,16}$/,'Use de 3 a 16 letras, números ou _.');
export const emailSchema=z.string().trim().max(254).email();
export const PASSWORD_MIN_LENGTH = 8;
export const passwordSchema=z.string().min(PASSWORD_MIN_LENGTH,`Use pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`).max(128,'Use no máximo 128 caracteres.');
export const profileSchema=z.object({display_name:z.string().trim().max(60),avatar_url:z.union([z.string().url().max(500).refine(v=>v.startsWith('https://'),'Use uma imagem HTTPS.'),z.literal('')])});
export const linkConfirmationSchema=z.object({kind:z.literal('link_confirm'),server_id:z.literal('cobblesouls'),event_id:z.string().uuid(),code:z.string().regex(/^CS-[A-F0-9]{20}$/),player_uuid:z.string().uuid(),nickname:nicknameSchema,identity_mode:z.enum(['online','offline']),player_authenticated:z.literal(true)}).strict();
export function requestStatus(r:{used_at:string|null;cancelled_at:string|null;expires_at:string;attempts:number},now=Date.now()) {if(r.used_at)return 'confirmed';if(r.cancelled_at)return 'cancelled';if(r.attempts>=5)return 'locked';if(Date.parse(r.expires_at)<=now)return 'expired';return 'pending';}
export function authDestination(value:unknown):'/conta'|'/admin'|'/minecraft/link' {return value==='/admin'||value==='/minecraft/link'?value:'/conta';}
