import { createFileRoute } from '@tanstack/react-router';
import { PageShell } from '@/components/PageShell';
import { EmptyState } from '@/components/community/PortalUI';
import { communityHead } from '@/lib/community/head';
import { useStore } from '@/lib/store';
export const Route=createFileRoute('/eventos')({head:()=>communityHead('Eventos','Avisos e eventos publicados pela equipe CobbleSouls.'),component:Events});
function Events(){const t=useStore().settings.texts;return <PageShell title="Eventos" eyebrow="Comunidade" subtitle="Novidades publicadas pela equipe.">{t.newsEnabled&&t.newsBody?<article className="border-l-2 border-cyan-glow pl-6"><h2 className="text-2xl font-bold">{t.newsTitle}</h2><p className="text-muted-foreground whitespace-pre-line mt-4">{t.newsBody}</p></article>:<EmptyState title="Nenhum evento anunciado" description="Acompanhe os próximos anúncios da equipe."/>}</PageShell>;}
