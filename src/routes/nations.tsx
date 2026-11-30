import { createFileRoute,redirect } from '@tanstack/react-router';
import { communityHead } from '@/lib/community/head';
export const Route=createFileRoute('/nations')({head:()=>communityHead('Portal da comunidade','Acompanhe a comunidade CobbleSouls.'),beforeLoad:()=>{throw redirect({to:'/',statusCode:301});}});
