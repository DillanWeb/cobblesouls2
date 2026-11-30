import { createFileRoute,Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState,useTransition } from 'react';
import { Search } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { playersOptions } from '@/lib/community/queries';
import { communityHead } from '@/lib/community/head';
import { presenceLabel } from '@/lib/community/contracts';
import { EmptyState,Pagination } from '@/components/community/PortalUI';
export const Route=createFileRoute('/jogadores')({head:()=>communityHead('Jogadores','Perfis públicos dos treinadores da comunidade CobbleSouls.'),loader:({context})=>context.queryClient.ensureQueryData(playersOptions()),component:Players});
function Players(){const [search,setSearch]=useState('');const [filters,setFilters]=useState({q:'',page:0});const [,transition]=useTransition();const {data}=useSuspenseQuery(playersOptions(filters));return <PageShell eyebrow="Comunidade" title="Jogadores" subtitle="Cada treinador tem uma jornada."><form className="flex gap-3 max-w-xl" onSubmit={e=>{e.preventDefault();transition(()=>setFilters({q:search,page:0}));}}><Input maxLength={16} aria-label="Pesquisar jogador" placeholder="Nickname do Minecraft" value={search} onChange={e=>setSearch(e.target.value)}/><Button><Search/>Buscar</Button></form><p className="py-6 text-sm text-muted-foreground">{data.total} perfis públicos</p>{data.rows.length?<div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{data.rows.map(p=><Link key={p.id} to="/player/$nickname" params={{nickname:p.nickname}} className="soul-card rounded-lg p-5 flex items-center gap-4"><img src={`https://crafthead.net/helm/${p.id}/64`} alt={p.nickname} className="h-14 w-14 rounded-md pixelated"/><div className="min-w-0"><h2 className="text-lg font-bold truncate">{p.nickname}</h2><p className="text-xs text-muted-foreground mt-1">{presenceLabel(p.online,p.presence_expires_at)}</p></div></Link>)}</div>:<EmptyState title="Nenhum perfil público disponível" description="Os perfis aparecerão após a sincronização e a autorização dos jogadores."/>}<Pagination total={data.total} page={filters.page} onChange={page=>transition(()=>setFilters(f=>({...f,page})))}/></PageShell>;}
