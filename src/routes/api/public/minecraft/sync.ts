import { createFileRoute } from '@tanstack/react-router';
import { snapshotSchema } from '@/lib/community/contracts';
import { verifyRotatingMinecraftSignature } from '@/lib/community/signature';
import { heartbeatSchema } from '@/lib/community/server-status';
export const Route=createFileRoute('/api/public/minecraft/sync')({server:{handlers:{POST:async({request})=>{
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 const reply=(body:object,status=200)=>Response.json(body,{status,headers});
 const secret=process.env['MINECRAFT_SYNC_SECRET'];if(!secret)return reply({error:'integration_not_configured'},503);
 if(!request.headers.get('content-type')?.includes('application/json'))return reply({error:'json_required'},415);
 if(Number(request.headers.get('content-length')??0)>4000000)return reply({error:'payload_too_large'},413);
 const reader=request.body?.getReader();if(!reader)return reply({error:'empty_body'},400);const parts:Uint8Array[]=[];let size=0;
 while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>4000000){await reader.cancel();return reply({error:'payload_too_large'},413);}parts.push(chunk.value);}
 const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}const body=new TextDecoder().decode(bytes);
 if(!await verifyRotatingMinecraftSignature(secret,process.env['MINECRAFT_SYNC_SECRET_PREVIOUS'],process.env['MINECRAFT_SYNC_SECRET_PREVIOUS_UNTIL'],request.headers.get('x-minecraft-timestamp'),request.headers.get('x-minecraft-signature'),body))return reply({error:'invalid_signature'},401);
 let input:unknown;try{input=JSON.parse(body);}catch{return reply({error:'invalid_json'},400);}
 if (input && typeof input === 'object' && 'kind' in input && input.kind === 'heartbeat') {
   if (size > 4096) return reply({ error: 'payload_too_large' }, 413);
   const heartbeat = heartbeatSchema.safeParse(input);
   if (!heartbeat.success) return reply({ error: 'invalid_heartbeat' }, 422);
   const data = heartbeat.data;
   const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
   const allowed = await supabaseAdmin.rpc('consume_minecraft_rate_limit', { p_bucket: 'sync:heartbeat', p_limit: 20 });
   if (allowed.error || allowed.data !== true) return reply({ error: 'rate_limited' }, 429);
   const result = await supabaseAdmin.rpc('record_minecraft_heartbeat', {
     p_observed_at: data.observed_at,
     p_online: data.online,
     p_online_players: data.online_players as unknown as number,
     p_minecraft_version: data.minecraft_version,
     p_mod_version: data.mod_version,
     p_max_players: data.max_players,
   });
   if (result.error) {
     console.error('[minecraft-heartbeat]', { code: result.error.code });
     return reply({ error: 'heartbeat_unavailable' }, 503);
   }
   return reply({ status: result.data ? 'applied' : 'ignored' });
 }
 const parsed=snapshotSchema.safeParse(input);if(!parsed.success)return reply({error:'invalid_snapshot',fields:parsed.error.issues.map(v=>({path:v.path,message:v.message}))},422);
 const payload=parsed.data;const ids=payload.kind==='catalog'?payload.pokemon.map(v=>v.id):payload.collection?.map(v=>v.id)??[];if(new Set(ids).size!==ids.length)return reply({error:'duplicate_entity_ids'},422);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))),v=>v.toString(16).padStart(2,'0')).join('');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const allowed=await supabaseAdmin.rpc('consume_minecraft_rate_limit',{p_bucket:'sync:snapshot',p_limit:120});
 if(allowed.error||allowed.data!==true)return reply({error:'rate_limited'},429);
 const result=await supabaseAdmin.rpc('apply_minecraft_snapshot',{p_event_id:payload.event_id,p_hash:hash,p_payload:JSON.parse(JSON.stringify(payload))});
 if(result.error){console.error('[minecraft-sync]',{event_id:payload.event_id,code:result.error.code});return reply({error:result.error.message.includes('event_id_conflict')?'event_id_conflict':'snapshot_rejected'},409);}
 return reply({event_id:payload.event_id,status:result.data});
}}}});
