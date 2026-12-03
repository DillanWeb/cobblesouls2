import { canDeleteAccount } from './recent-auth';
import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireVerifiedAccount } from '@/lib/account/verified-account';
import { z } from 'zod';
import { nicknameSchema,profileSchema } from './schemas';
export const getAccount=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');
 const [profile,connection,requests,audit]=await Promise.all([
 context.supabase.from('profiles').select('display_name,avatar_url').eq('id',context.userId).maybeSingle(),
 context.supabase.from('minecraft_connections').select('id,nickname,player_uuid,identity_mode,linked_at,server_id').eq('user_id',context.userId).maybeSingle(),
 context.supabase.from('minecraft_link_requests').select('id,requested_nickname,expires_at,used_at,cancelled_at,attempts').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(1),
 context.supabase.from('minecraft_link_audit').select('id,action,created_at').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(10)]);
 if(profile.error||connection.error||requests.error||audit.error)throw new Error('Não foi possível carregar sua conta.');
 const providers = Array.from(
   new Set(
     (context.verifiedUser.identities ?? [])
       .map((identity) => identity.provider)
       .filter((provider): provider is string => typeof provider === 'string' && provider.length > 0),
   ),
 );
 return {
   profile: profile.data ?? { display_name: '', avatar_url: null },
   connection: connection.data,
   request: requests.data[0] ?? null,
   audit: audit.data,
   security: {
     email: context.verifiedUser.email ?? '',
     emailConfirmedAt: context.verifiedUser.email_confirmed_at ?? null,
     lastSignInAt: context.verifiedUser.last_sign_in_at ?? null,
     providers,
     hasMfa: context.hasVerifiedMfa,
   },
   integrationConfigured: !!process.env['MINECRAFT_SYNC_SECRET'],
 };
});
export const saveProfile=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>profileSchema.parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const r=await context.supabase.from('profiles').update({...data,avatar_url:data.avatar_url||null}).eq('id',context.userId).select('id').single();if(r.error)throw new Error('Não foi possível salvar seu perfil.');return {ok:true};
});
export const requestLink=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>nicknameSchema.parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
 const r=await supabaseAdmin.rpc('server_request_minecraft_link',{p_user_id:context.userId,p_nickname:data});
 if(r.error)throw new Error('Confirme seu e-mail antes de solicitar o vínculo.');
 return z.union([z.object({id:z.string().uuid(),code:z.string(),expires_at:z.string()}),z.object({error:z.string()})]).parse(r.data);
});
export const cancelLink=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>z.string().uuid().parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
 const r=await supabaseAdmin.rpc('server_cancel_minecraft_link',{p_user_id:context.userId,p_id:data});
 if(r.error)throw new Error('Não foi possível cancelar.');
 return {ok:true};
});
export const getAdminLinks=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>z.object({q:z.string().max(16).regex(/^[A-Za-z0-9_]*$/).default(''),page:z.number().int().min(0).max(10000).default(0)}).parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(role.error||!role.data)throw new Error('Acesso restrito.');
 let query=context.supabase.from('minecraft_connections').select('id,nickname,player_uuid,identity_mode,linked_at',{count:'exact'});if(data.q)query=query.ilike('nickname',`%${data.q}%`);
 const [links,audit]=await Promise.all([query.order('linked_at',{ascending:false}).range(data.page*30,data.page*30+29),context.supabase.from('minecraft_link_audit').select('id,action,created_at').order('created_at',{ascending:false}).limit(30)]);if(links.error||audit.error)throw new Error('Consulta indisponível.');return {rows:links.data,total:links.count??0,audit:audit.data};
});
export const disconnectLink=createServerFn({method:'POST'}).middleware([requireVerifiedAccount]).inputValidator((v:unknown)=>z.string().uuid().parse(v)).handler(async({data,context})=>{
 setResponseHeader('Cache-Control','no-store');
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(role.error||!role.data)throw new Error('Acesso restrito.');
 const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
 const r=await supabaseAdmin.rpc('server_admin_disconnect_minecraft',{p_admin_id:context.userId,p_id:data});
 if(r.error)throw new Error('Não foi possível desvincular.');
 return {ok:true};
});

export const deleteOwnAccount = createServerFn({ method: 'POST' })
  .middleware([requireVerifiedAccount])
  .inputValidator((value: unknown) => z.literal('EXCLUIR').parse(value))
  .handler(async ({ context }) => {
    setResponseHeader('Cache-Control', 'no-store');
    if (!canDeleteAccount(context.claims.amr)) return { status: 'reauthenticate' } as const;

    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error) return { status: 'unavailable' } as const;
    if (role.data) return { status: 'administrator' } as const;

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const ready = await supabaseAdmin.rpc('account_deletion_ready');
    if (ready.error || ready.data !== true) return { status: 'unavailable' } as const;

    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (error) {
      console.error('[account-deletion]', { code: error.code });
      return { status: 'unavailable' } as const;
    }
    return { status: 'deleted' } as const;
  });
