import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import defaultLogo from "@/assets/cobblesouls-logo.png.asset.json";
export type Contributor = {id:string;name:string;avatar?:string;note?:string};
const defaultTexts = () => ({
  homeHeroTitle: "CobbleSouls",
  homeHeroSubtitle: "O servidor brasileiro de Cobblemon onde treinadores forjam suas almas em batalhas épicas.",
  homeExploreTitle: "Explore o mundo",
  homeDiscordUrl: "https://discord.gg/QDMGHhsrSw",
  homeCardComoFuncionaTitle: "Como Funciona",
  homeCardComoFuncionaDesc: "Conheça o servidor e prepare sua aventura.",
  homeCardSobreTitle: "Sobre Nós",
  homeCardSobreDesc: "Nossa missão e objetivo com a comunidade.",
  homeCardModpackTitle: "Modpack",
  homeCardModpackDesc: "Original Modrinth ou pirata via pasta.",
  homeCardRegrasTitle: "Regras",
  homeCardRegrasDesc: "Conduta, cheats, construção e mais.",
  newsEnabled: false,
  newsTitle: "Aviso",
  newsBody: "",
  comoFuncionaTitle: "Como Funciona o CobbleSouls",
  comoFuncionaSubtitle: "Uma comunidade de treinadores no universo Cobblemon.",
  comoFuncionaIntroTitle: "O QUE É O COBBLESOULS?",
  comoFuncionaIntroBody:
    "O CobbleSouls reúne Pokémon, Minecraft e uma comunidade brasileira de treinadores. Explore o mundo, capture Pokémon e compartilhe sua jornada.",
  comoFuncionaEventos:
    "Shiny Boost\nTaxa de Captura 2x\nItens Raros\nPoções de XP\nSpawn de Pokémon Raros\nEventos Temáticos",
  comoFuncionaLaunchDate: "30 DE JUNHO",
  comoFuncionaLaunchTime: "EM BREVE",
  comoFuncionaLaunchTagline: "Sua jornada começa aqui.",
  comoFuncionaThanks: "Agradeço de coração a todos que decidiram participar e acreditar nesse projeto.",
  comoFuncionaFarewell: "Nos vemos no CobbleSouls! ⚡❤️",
  regrasIntro:
    "Não existe nenhuma regra excepcional que deve ser seguida.\nNo geral, tenham bom senso. Todos querem jogar para se divertir, tente não estragar isso.",
  regrasBanner:
    "✦ PARA MANTER A ORDEM E O PROPÓSITO DE UM JOGO DIVERTIDO, ✦\nTEMOS APENAS AS SEGUINTES REGRAS BÁSICAS:",
  regrasRule1Title: "Não use Cheat / Não trapaceie",
  regrasRule1Desc: "Qualquer tipo de vantagem indevida é proibida. Jogue limpo!",
  regrasRule2Title: "Não estrague o jogo de outro jogador",
  regrasRule2Desc: "Respeite os outros jogadores e não atrapalhe a diversão de ninguém.",
  regrasRule3Title: "Sem roubo",
  regrasRule3Desc: "Não roube itens, Pokémon ou qualquer coisa que não seja sua.",
  regrasTone:
    "Matar o amiguinho na casa dele uma ou duas vezes ainda tá na esportiva, mas explodir a casa do mano já é pesar demais a mão.\n\n✦ BOM SENSO, RESPEITO E DIVERSÃO ACIMA DE TUDO! ✦",
  regrasFooter: "Vamos jogar, competir e nos divertir! | Seja um verdadeiro treinador!",
  modpackTitle: "Modpack",
  modpackSubtitle: "Escolha sua versão e prepare seu .minecraft para a aventura.",
  modpackOriginalDescription:
    "A instalação do ModPack é realizada através do Launcher Modrinth. Baixe o arquivo e importe no Modrinth para começar a jogar.",
  modpackPirataDescription:
    "Instalação manual. Basta arrastar todas as pastas para o seu .minecraft.",
  modpackOriginalUrl: "https://drive.google.com/file/d/1J_jFWZNu7az_uZZ21-tVYbH2tp80yod2/view?usp=sharing",
  modpackPirataUrl: "https://drive.google.com/file/d/1rvKK4TPonq8yb-aKOOq4_dV1dBwMxXMR/view?usp=sharing",
  modrinthUrl: "https://modrinth.com/app",
  sobreTitle: "Sobre Nós",
  sobreSubtitle: "Conheça quem criou o CobbleSouls.",
  sobreCreatorName: "DiZin",
  sobreCreatorAvatar: "https://crafthead.net/helm/DiZinGrZ/128",
  sobreCreatorDescription:
    "O CobbleSouls foi feito por DiZin, pensado para trazer uma experiência competitiva divertida, organizada e cheia de personalidade para a comunidade. A proposta é reunir aventuras, eventos e a comunidade em um só lugar.",
  sobreHighlight1: "Feito por DiZin com foco em competição, eventos e diversão.",
  sobreHighlight2: "Um projeto criado para unir Pokémon e Minecraft em uma temporada marcante.",
  sobreHighlight3: "Cada detalhe foi pensado para entregar uma experiência única para a comunidade.",
  sobreFarewell: "Nos vemos no CobbleSouls! ⚡❤️",
});


export type SiteTexts = ReturnType<typeof defaultTexts>;
export type Settings = {logoUrl:string;serverIp:string;texts:SiteTexts};
export type State = {settings:Settings;contributors:Contributor[]};
const defaults=():State=>({settings:{logoUrl:defaultLogo.url,serverIp:"play.cobblesouls.com.br",texts:defaultTexts()},contributors:[]});
function normalize(value:unknown):State {
 const def=defaults(); if(!value||typeof value!=="object")return def;
 const parsed=value as Partial<State>;
 return {settings:{...def.settings,...parsed.settings,texts:{...def.settings.texts,...parsed.settings?.texts}},contributors:Array.isArray(parsed.contributors)?parsed.contributors:[]};
}
let currentState=defaults();const listeners=new Set<(s:State)=>void>();
let pending:State|null=null;let timer:ReturnType<typeof setTimeout>|null=null;let saving=false;
const clientId=Math.random().toString(36).slice(2);let lastRemote=0;
function notify(){for(const fn of listeners)fn(currentState);}
async function refresh(){
 const r=await supabase.from("site_content").select("data,updated_at").eq("id","singleton").maybeSingle();
 if(r.error||!r.data||pending||saving)return;
 const ts=Date.parse(r.data.updated_at);if(ts<=lastRemote)return;lastRemote=ts;
 const raw=r.data.data as Record<string,unknown>;if(raw['__clientId']===clientId)return;
 currentState=normalize(raw);notify();
}
async function flush(){
 if(saving||!pending)return;const next=pending;pending=null;saving=true;
 const r=await supabase.from("site_content").update({data:JSON.parse(JSON.stringify({...next,__clientId:clientId})),updated_at:new Date().toISOString()}).eq("id","singleton").select("id").single();
 saving=false;if(r.error){if(!pending)pending=next;toast.error("Não foi possível salvar. Confira seu acesso e tente novamente.");throw new Error("Falha ao salvar configurações");}
 if(pending)await flush();
}
function schedule(s:State){pending=s;if(timer)clearTimeout(timer);timer=setTimeout(()=>void flush().catch(()=>{}),500);}
let channel: ReturnType<typeof supabase.channel> | null = null;
let poll: ReturnType<typeof setInterval> | null = null;
function startSync() {
 if(channel)return;
 void refresh();
 channel=supabase.channel('site-content',{config:{private:true}}).on('broadcast',{event:'changed'},()=>void refresh()).subscribe(status=>{if(status==='SUBSCRIBED')void refresh();});
 poll=setInterval(()=>void refresh(),15000);
}
export function useStore(){
 // Stable SSR snapshot; live shared state is applied only after hydration.
 const [state,setState]=useState<State>(defaults);
 useEffect(()=>{
  listeners.add(setState);setState(currentState);startSync();
  return()=>{
   listeners.delete(setState);
   if(!listeners.size){if(channel)void supabase.removeChannel(channel);channel=null;if(poll)clearInterval(poll);poll=null;}
  };
 },[]);
 return state;
}
export const store={get:()=>currentState,set:(fn:(s:State)=>State)=>{currentState=fn(currentState);notify();schedule(currentState);},saveAll:async(s:State)=>{currentState=s;notify();pending=s;if(timer)clearTimeout(timer);await flush();},uid:()=>crypto.randomUUID()};
