import { queryOptions,useQuery,useQueryClient } from '@tanstack/react-query';
import { useEffect,useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { getAccount } from './account.functions';
import { authDestination } from './schemas';

export const AUTH_REDIRECT_KEY = 'cobblesouls_auth_redirect';

export function saveAuthRedirect(path: unknown) {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(AUTH_REDIRECT_KEY, authDestination(path));
}

export function consumeAuthRedirect(): '/conta' | '/admin' | '/minecraft/link' | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(AUTH_REDIRECT_KEY);
  if (!raw) return null;
  sessionStorage.removeItem(AUTH_REDIRECT_KEY);
  return authDestination(raw);
}

export const accountOptions=()=>queryOptions({queryKey:['private-account'],queryFn:()=>getAccount(),staleTime:0});
export function useAccountUser(){
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  return useQuery({
    queryKey:['auth-user'],
    queryFn:async()=>{
      const {data,error}=await supabase.auth.getUser();
      if(error||!data.user?.email_confirmed_at)return null;
      const aal=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if(!aal.error&&aal.data.nextLevel==='aal2'&&aal.data.currentLevel!=='aal2')return null;
      return data.user;
    },
    enabled:ready,
  });
}
export function useSignOut(){const qc=useQueryClient();const navigate=useNavigate();return async(scope:'global'|'local'='global')=>{const {error}=await supabase.auth.signOut({scope});if(error)throw new Error('Não foi possível sair.');await qc.cancelQueries();qc.clear();await navigate({to:'/auth',search:{redirect:'/conta',mode:'login'},replace:true});};}
