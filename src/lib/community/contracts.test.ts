import { describe,it,expect } from 'vitest';
import { snapshotSchema,pokemonSchema,achievementSchema,progressPercent,presenceLabel } from './contracts';
import { verifyMinecraftSignature } from './signature';
const player={kind:'player',event_id:'00000000-0000-4000-8000-000000000001',version:1,player:{id:'00000000-0000-4000-8000-000000000002',nickname:'TestPlayer'}};
const achievement={name:'Teste',description:'Objetivo de teste',category:'collector',rarity:'common',icon:'medal',metric:'unique_species',target:50,active:false};
describe('Regras do portal',()=>{
 it('aceita skin HTTPS e último acesso real, mas não skin HTTP',()=>{
   const data={...player,player:{...player.player,skin_url:'https://textures.minecraft.net/texture/example',last_seen_at:'2026-12-04T16:13:00Z'}};
   expect(snapshotSchema.safeParse(data).success).toBe(true);
   expect(snapshotSchema.safeParse({...data,player:{...data.player,skin_url:'http://example.com/skin.png'}}).success).toBe(false);
 });
 it('não publica nenhuma informação sem autorização',()=>{const p=snapshotSchema.parse(player);if(p.kind!=='player')throw new Error('Tipo incorreto');expect(p.player.privacy).toEqual({profile:false,stats:false,collection:false,history:false,achievements:false});});
 it('não presume disponibilidade no servidor',()=>{const p=pokemonSchema.parse({id:'test:species',name:'Espécie de teste',primary_type:'normal',source_mod:'test'});expect(p.availability).toBe('unconfigured');});
 it('não aceita estatísticas de rank como gameplay do portal',()=>{expect(snapshotSchema.safeParse({...player,metrics:{rank:10}}).success).toBe(false);});
 it('não aceita histórico de liga',()=>{expect(snapshotSchema.safeParse({...player,activities:[{id:'00000000-0000-4000-8000-000000000003',kind:'league',title:'Teste',occurred_at:'2026-11-30T00:00:00Z'}]}).success).toBe(false);});
 it('mantém os objetivos solicitados de 1, 10, 50 e 100',()=>{for(const target of [1,10,50,100])expect(achievementSchema.parse({...achievement,target}).target).toBe(target);});
 it('preserva alvo de 50 capturas diferentes e calcula 32/50 como 64%',()=>{expect(achievementSchema.parse(achievement).target).toBe(50);expect(progressPercent(32,50)).toBe(64);});
 it('impede metas zero e progresso negativo vindo do servidor',()=>{expect(achievementSchema.safeParse({...achievement,target:0}).success).toBe(false);expect(snapshotSchema.safeParse({...player,metrics:{captures:-1}}).success).toBe(false);});
 it('exige versões positivas e UUID, não nick, como identidade',()=>{expect(snapshotSchema.safeParse({...player,version:0}).success).toBe(false);expect(snapshotSchema.safeParse({...player,player:{id:'TestPlayer',nickname:'TestPlayer'}}).success).toBe(false);});
 it('não mostra jogador online após expiração da presença',()=>{expect(presenceLabel(true,'2026-11-30T00:00:00Z',Date.parse('2026-11-30T00:03:00Z'))).toBe('Status não informado');});
});
describe('Assinatura Minecraft',()=>{
 const secret='fixture-only-not-a-production-secret';const timestamp='1795996800';const body='{"test":true}';
 async function signature(){const encoder=new TextEncoder();const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const raw=await crypto.subtle.sign('HMAC',key,encoder.encode(`${timestamp}.${body}`));return 'sha256='+Array.from(new Uint8Array(raw),b=>b.toString(16).padStart(2,'0')).join('');}
 it('aceita apenas a assinatura válida do corpo original',async()=>{const sig=await signature();expect(await verifyMinecraftSignature(secret,timestamp,sig,body,Number(timestamp)*1000)).toBe(true);expect(await verifyMinecraftSignature(secret,timestamp,sig,body+'x',Number(timestamp)*1000)).toBe(false);});
 it('rejeita assinatura fora da janela de cinco minutos',async()=>{expect(await verifyMinecraftSignature(secret,timestamp,await signature(),body,Number(timestamp)*1000+300001)).toBe(false);});
 it('recusa requisição pública sem assinatura',async()=>{expect(await verifyMinecraftSignature(secret,timestamp,null,body,Number(timestamp)*1000)).toBe(false);});
});
