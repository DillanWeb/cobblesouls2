import { createFileRoute,Link } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { communityHead } from '@/lib/community/head';
import { useStore } from '@/lib/store';
export const Route=createFileRoute('/suporte')({head:()=>communityHead('Suporte','Fale com a equipe CobbleSouls pelo Discord oficial.'),component:Support});
function Support(){const t=useStore().settings.texts;return <PageShell title="Suporte" eyebrow="Equipe CobbleSouls" subtitle="Fale com a comunidade e com a equipe."><div className="max-w-2xl mx-auto text-center py-8"><MessageCircle className="mx-auto text-cyan-glow mb-6" size={48}/><h2 className="text-2xl font-bold">Discord oficial</h2><Button asChild className="mt-6" size="lg"><a href={t.homeDiscordUrl} target="_blank" rel="noreferrer"><MessageCircle/>Entrar no Discord</a></Button><div className="flex justify-center flex-wrap gap-6 mt-10"><Link to="/modpack" className="text-cyan-glow">Instalação</Link><Link to="/regras" className="text-cyan-glow">Regras</Link><Link to="/sobre" className="text-cyan-glow">Sobre nós</Link></div></div></PageShell>;}
