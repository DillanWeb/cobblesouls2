import { queryOptions,useQuery,useQueryClient } from '@tanstack/react-query';
import { useEffect,useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { getAccount } from './account.functions';
export const accountOptions=()=>queryOptions({queryKey:['private-account'],queryFn:()=>getAccount(),staleTime:0});
export function useAccountUser(){const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);return useQuery({queryKey:['auth-user'],queryFn:async()=>{const {data,error}=await supabase.auth.getUser();if(error||!data.user?.email_confirmed_at)return null;return data.user;},enabled:ready});}
export function useSignOut(){const qc=useQueryClient();const navigate=useNavigate();return async()=>{const {error}=await supabase.auth.signOut();if(error)throw new Error('Não foi possível sair.');await qc.cancelQueries();qc.clear();await navigate({to:'/auth',search:{redirect:'/conta',mode:'login'},replace:true});};}
