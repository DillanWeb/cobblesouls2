import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { catalogFiltersSchema } from './contracts';

function publicClient() {
  const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
  if(!url||!key) throw new Error('Leitura do portal indisponível');
  return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
}
export const getCatalog=createServerFn({method:'GET'}).inputValidator((v:unknown)=>catalogFiltersSchema.parse(v)).handler(async({data})=>{
  const db=publicClient();
  let q=db.from('pokemon_catalog').select('id,dex_number,name,image_url,primary_type,secondary_type,generation,rarity,availability,legendary,mythical,regional,has_forms,source_mod',{count:'exact'});
  if(data.q) { if(/^\d+$/.test(data.q))q=q.eq('dex_number',Number(data.q));else q=q.ilike('name',`%${data.q.replace(/[%_\\]/g,'')}%`); }
  if(data.primary)q=q.eq('primary_type',data.primary);if(data.secondary)q=q.eq('secondary_type',data.secondary);if(data.generation)q=q.eq('generation',data.generation);if(data.rarity)q=q.eq('rarity',data.rarity);if(data.availability)q=q.eq('availability',data.availability);
  if(data.legendary)q=q.eq('legendary',true);if(data.mythical)q=q.eq('mythical',true);if(data.regional)q=q.eq('regional',true);if(data.forms)q=q.eq('has_forms',true);
  const result=await q.order('dex_number',{nullsFirst:false}).order('id').range(data.page*48,data.page*48+47);if(result.error)throw new Error('Não foi possível carregar a Pokédex');return {rows:result.data,total:result.count??0};
});
export const getPokemon=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.string().max(120).parse(v)).handler(async({data})=>{
  const r=await publicClient().from('pokemon_catalog').select('*').eq('id',data).maybeSingle();if(r.error)throw new Error('Não foi possível consultar o Pokémon');return r.data;
});
export const getPlayers=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({q:z.string().max(16).default(''),page:z.number().int().min(0).default(0)}).parse(v)).handler(async({data})=>{
  const r=await publicClient().from('minecraft_players').select('id,nickname,joined_at,online,presence_expires_at,synced_at',{count:'exact'}).ilike('nickname',`%${data.q.replace(/[%_\\]/g,'')}%`).order('nickname').range(data.page*48,data.page*48+47);if(r.error)throw new Error('Não foi possível carregar os jogadores');return {rows:r.data,total:r.count??0};
});
export const getAchievements=createServerFn({method:'GET'}).handler(async()=>{const r=await publicClient().from('achievements').select('*').eq('active',true).is('deleted_at',null).order('created_at').limit(500);if(r.error)throw new Error('Não foi possível carregar as conquistas');return r.data;});
export const getPlayer=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.string().regex(/^[A-Za-z0-9_]{3,16}$/).parse(v)).handler(async({data})=>{
 const db=publicClient();const p=await db.from('minecraft_players').select('*').ilike('nickname',data).maybeSingle();if(p.error)throw new Error('Não foi possível carregar o perfil');if(!p.data)return null;
 const player=p.data;const [stats,progress]=await Promise.all([db.from('player_stats').select('metrics').eq('player_id',player.id).maybeSingle(),db.from('player_achievements').select('progress,unlocked_at,achievements(*)').eq('player_id',player.id).order('achievement_id').limit(500)]);
 if(stats.error||progress.error)throw new Error('Não foi possível carregar as informações públicas');return {player,metrics:stats.data?.metrics??null,progress:progress.data??[]};
});
export const getCollection=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),page:z.number().int().min(0).default(0),sort:z.enum(['name','dex','type','date','favorite']).default('date')}).parse(v)).handler(async({data})=>{
 let q=publicClient().from('player_collection').select('*,pokemon_catalog(id,name,dex_number,image_url,primary_type,secondary_type)',{count:'exact'}).eq('player_id',data.id);
 if(data.sort==='favorite')q=q.order('favorite',{ascending:false});
 if(data.sort==='name')q=q.order('name',{referencedTable:'pokemon_catalog',ascending:true});
 if(data.sort==='dex')q=q.order('dex_number',{referencedTable:'pokemon_catalog',ascending:true});
 if(data.sort==='type')q=q.order('primary_type',{referencedTable:'pokemon_catalog',ascending:true});
 const r=await q.order('captured_at',{ascending:false,nullsFirst:false}).order('id').range(data.page*48,data.page*48+47);if(r.error)throw new Error('Não foi possível carregar a coleção');return {rows:r.data,total:r.count??0};
});
export const getActivities=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),page:z.number().int().min(0).default(0)}).parse(v)).handler(async({data})=>{const r=await publicClient().from('player_activities').select('*',{count:'exact'}).eq('player_id',data.id).order('occurred_at',{ascending:false}).range(data.page*30,data.page*30+29);if(r.error)throw new Error('Não foi possível carregar o histórico');return {rows:r.data,total:r.count??0};});
