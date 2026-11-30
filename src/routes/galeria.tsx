import { createFileRoute } from '@tanstack/react-router';
import { PageShell } from '@/components/PageShell';
import { communityHead } from '@/lib/community/head';
import scene from '@/assets/cobblesouls-night-scene.webp.asset.json';
import arena from '@/assets/arena.jpg.asset.json';
import building from '@/assets/building.jpg.asset.json';
export const Route=createFileRoute('/galeria')({head:()=>communityHead('Galeria','Artes e cenários oficiais do portal CobbleSouls.'),component:Gallery});
function Gallery(){return <PageShell title="Galeria" eyebrow="Universo CobbleSouls" subtitle="Artes e cenários oficiais do portal."><div className="grid md:grid-cols-2 gap-6">{[{image:scene.url,title:'Cenário oficial CobbleSouls'},{image:arena.url,title:'Arena'},{image:building.url,title:'Construções'}].map(a=><figure key={a.title}><a href={a.image} target="_blank" rel="noreferrer"><img src={a.image} alt={a.title} className="aspect-video w-full object-cover rounded-lg border border-border" loading="lazy"/></a><figcaption className="mt-3 text-muted-foreground text-sm">{a.title}</figcaption></figure>)}</div></PageShell>;}
