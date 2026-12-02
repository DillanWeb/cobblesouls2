import { createFileRoute } from '@tanstack/react-router';
import { snapshotSchema } from '@/lib/community/contracts';
import { verifyMinecraftSignature } from '@/lib/community/signature';
import { heartbeatSchema } from '@/lib/community/server-status';
export const Route=createFileRoute('/api/public/minecraft/sync')({server:{handlers:{POST:async({request})=>{
 const secret=process.env['MINECRAFT_SYNC_SECRET'];if(!secret)return Response.json({error:'integration_not_configured'},{status:503});
 if(!request.headers.get('content-type')?.includes('application/json'))return Response.json({error:'json_required'},{status:415});
 if(Number(request.headers.get('content-length')??0)>4000000)return Response.json({error:'payload_too_large'},{status:413});
 const reader=request.body?.getReader();if(!reader)return Response.json({error:'empty_body'},{status:400});const parts:Uint8Array[]=[];let size=0;
 while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>4000000){await reader.cancel();return Response.json({error:'payload_too_large'},{status:413});}parts.push(chunk.value);}
 const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}const body=new TextDecoder().decode(bytes);
 if(!await verifyMinecraftSignature(secret,request.headers.get('x-minecraft-timestamp'),request.headers.get('x-minecraft-signature'),body))return Response.json({error:'invalid_signature'},{status:401});
 let input:unknown;try{input=JSON.parse(body);}catch{return Response.json({error:'invalid_json'},{status:400});}
 if (input && typeof input === 'object' && 'kind' in input && input.kind === 'heartbeat') {
   const heartbeat = heartbeatSchema.safeParse(input);
   if (!heartbeat.success) return Response.json({ error: 'invalid_heartbeat' }, { status: 422 });
   const data = heartbeat.data;
   const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
   const recordHeartbeat = supabaseAdmin.rpc as unknown as (
     fn: string,
     args: Record<string, unknown>,
   ) => Promise<{ data: unknown; error: { code?: string } | null }>;
   const result = await recordHeartbeat('record_minecraft_heartbeat', {
     p_observed_at: data.observed_at,
     p_online: data.online,
     p_online_players: data.online_players,
     p_minecraft_version: data.minecraft_version,
     p_mod_version: data.mod_version,
   });
   if (result.error) {
     console.error('[minecraft-heartbeat]', { code: result.error.code });
     return Response.json({ error: 'heartbeat_unavailable' }, { status: 503 });
   }
   return Response.json({ status: result.data ? 'applied' : 'ignored' });
 }
 const parsed=snapshotSchema.safeParse(input);if(!parsed.success)return Response.json({error:'invalid_snapshot',fields:parsed.error.issues.map(v=>({path:v.path,message:v.message}))},{status:422});
 const payload=parsed.data;const ids=payload.kind==='catalog'?payload.pokemon.map(v=>v.id):payload.collection?.map(v=>v.id)??[];if(new Set(ids).size!==ids.length)return Response.json({error:'duplicate_entity_ids'},{status:422});
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))),v=>v.toString(16).padStart(2,'0')).join('');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const result=await supabaseAdmin.rpc('apply_minecraft_snapshot',{p_event_id:payload.event_id,p_hash:hash,p_payload:JSON.parse(JSON.stringify(payload))});
 if(result.error){console.error('[minecraft-sync]',{event_id:payload.event_id,code:result.error.code});return Response.json({error:result.error.message.includes('event_id_conflict')?'event_id_conflict':'snapshot_rejected'},{status:409});}
 return Response.json({event_id:payload.event_id,status:result.data});
}}}});
