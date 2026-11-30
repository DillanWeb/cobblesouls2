import { createFileRoute,Outlet } from '@tanstack/react-router';
export const Route=createFileRoute('/pokedex')({component:()=> <Outlet/>});
