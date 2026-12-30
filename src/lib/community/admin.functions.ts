import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireVerifiedAccount } from '@/lib/account/verified-account';
import { z } from 'zod';
import { achievementSchema } from './contracts';
export const adminAccess=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const invitation=await supabaseAdmin.rpc('server_accept_admin_invitation',{p_user_id:context.userId});
 if(invitation.error)throw new Error('Não foi possível verificar o convite');
 const r=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(r.error)throw new Error('Não foi possível verificar o acesso');return r.data;
});
export const saveAchievement=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>achievementSchema.parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!role.data||role.error)throw new Error('Acesso não autorizado');
 const {id,...value}=data;const q=id?context.supabase.from('achievements').update(value).eq('id',id):context.supabase.from('achievements').insert(value);const r=await q.select().single();if(r.error)throw new Error('Não foi possível salvar a conquista');return r.data;
});
export const deleteAchievement=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>z.string().uuid().parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!role.data||role.error)throw new Error('Acesso não autorizado');
 const r=await context.supabase.from('achievements').update({active:false,deleted_at:new Date().toISOString()}).eq('id',data).select('id').single();if(r.error)throw new Error('Não foi possível excluir a conquista');return {ok:true};
});
export const achievementHolders=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),page:z.number().int().min(0).default(0)}).parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!role.data||role.error)throw new Error('Acesso não autorizado');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.from('player_achievements').select('unlocked_at,minecraft_players(id,nickname)',{count:'exact'}).eq('achievement_id',data.id).not('unlocked_at','is',null).order('unlocked_at',{ascending:false}).range(data.page*30,data.page*30+29);if(r.error)throw new Error('Não foi possível consultar os desbloqueios');return {rows:r.data,total:r.count??0};
});
