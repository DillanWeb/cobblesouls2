import { createFileRoute,Link } from '@tanstack/react-router';
import { BookOpen,Download,Shield } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { communityHead } from '@/lib/community/head';
export const Route=createFileRoute('/guias')({head:()=>communityHead('Guias','Instalação, regras e primeiros passos no CobbleSouls.'),component:Guides});
function Guides(){return <PageShell title="Guias" eyebrow="Primeiros Passos" subtitle="Prepare sua jornada no CobbleSouls."><div className="grid md:grid-cols-3 gap-5">{[{to:'/modpack',title:'Instalar o modpack',icon:Download},{to:'/regras',title:'Regras do servidor',icon:Shield},{to:'/como-funciona',title:'Conhecer o servidor',icon:BookOpen}].map(g=><Link key={g.to} to={g.to} className="soul-card rounded-lg p-8"><g.icon className="text-cyan-glow mb-5"/><h2 className="text-xl font-bold">{g.title}</h2></Link>)}</div><Link to="/sobre" className="block mt-8 text-cyan-glow">Conheça a equipe e os apoiadores →</Link></PageShell>;}
