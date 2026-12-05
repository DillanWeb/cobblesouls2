import { createFileRoute } from '@tanstack/react-router';
import { linkConfirmationSchema } from '@/lib/account/schemas';
import { z } from 'zod';
import { verifyRotatingMinecraftSignature } from '@/lib/community/signature';
const initiationSchema = linkConfirmationSchema.omit({ code: true, kind: true }).extend({ kind: z.literal('link_init') });
export const Route=createFileRoute('/api/public/minecraft/link')({server:{handlers:{POST:async({request})=>{
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};const reply=(body:object,status:number)=>Response.json(body,{status,headers});
 const secret=process.env['MINECRAFT_SYNC_SECRET'];if(!secret)return reply({error:'integration_not_configured'},503);
 if(!request.headers.get('content-type')?.includes('application/json'))return reply({error:'json_required'},415);
 const reader=request.body?.getReader();if(!reader)return reply({error:'empty_body'},400);let bytes=0;const parts:Uint8Array[]=[];
 while(true){const r=await reader.read();if(r.done)break;bytes+=r.value.length;if(bytes>4096){await reader.cancel();return reply({error:'payload_too_large'},413);}parts.push(r.value);}
 const raw=new Uint8Array(bytes);let offset=0;for(const p of parts){raw.set(p,offset);offset+=p.length;}const body=new TextDecoder().decode(raw);
 if(!await verifyRotatingMinecraftSignature(secret,process.env['MINECRAFT_SYNC_SECRET_PREVIOUS'],process.env['MINECRAFT_SYNC_SECRET_PREVIOUS_UNTIL'],request.headers.get('x-minecraft-timestamp'),request.headers.get('x-minecraft-signature'),body))return reply({error:'invalid_signature'},401);
 let input:unknown;try{input=JSON.parse(body);}catch{return reply({error:'invalid_json'},400);}const parsed=z.union([linkConfirmationSchema, initiationSchema]).safeParse(input);if(!parsed.success)return reply({error:'invalid_confirmation'},422);
 const hash=async(v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),b=>b.toString(16).padStart(2,'0')).join('');
 const p=parsed.data;const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 if (p.kind === 'link_init') {
   const result = await supabaseAdmin.rpc('initiate_minecraft_link', { p_event_id:p.event_id, p_body_hash:await hash(body), p_uuid:p.player_uuid, p_nickname:p.nickname, p_mode:p.identity_mode });
   if (result.error) return reply({ error:'initiation_rejected' },409);
   const value = z.object({ status:z.string(), code:z.string().optional(), expires_at:z.string().optional() }).parse(result.data);
   return reply(value, value.status === 'created' || value.status === 'duplicate' ? 200 : value.status === 'rate_limited' ? 429 : 409);
 }
 const r=await supabaseAdmin.rpc('confirm_minecraft_link',{p_event_id:p.event_id,p_body_hash:await hash(body),p_code_hash:await hash(p.code),p_uuid:p.player_uuid,p_nickname:p.nickname,p_mode:p.identity_mode});
 if(r.error)return reply({error:'confirmation_rejected'},409);
 if(r.data==='rate_limited')return reply({error:'rate_limited'},429);
 return reply({status:r.data},r.data==='confirmed'?200:409);
}}}});
