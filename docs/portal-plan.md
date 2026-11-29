# Plano por etapas — CobbleSouls

## Estrutura encontrada
TanStack Start e React, componentes existentes, tema e artes oficiais, páginas Início, Modpack, Regras, Como Funciona, Sobre e Admin. O único registro persistente atual é `site_state`: configurações, contribuições e os sistemas competitivos. Não há integração Minecraft, catálogo de espécies, contas administrativas confiáveis ou perfis sincronizados.

## Alterações previstas
1. Desativar as páginas e os editores competitivos; manter URLs antigas com redirecionamento e arquivar dados sem apagá-los.
2. Preservar textos, IP, downloads e contribuições em conteúdo público separado; restringir alterações a contas administrativas verificadas.
3. Criar catálogo da instalação real, com origem/versão, disponibilidade explícita e dados de formas, habilidades, evoluções e localização; não popular espécies sem exportação verificada.
4. Criar jogadores por UUID e tabelas separadas de estatísticas, coleção, histórico e progresso. A leitura pública exige autorização enviada pelo Minecraft; ausência de autorização permanece privada.
5. Criar definições de conquistas administráveis. Progresso só é recebido de fontes autenticadas; desbloqueio atômico e único por jogador/conquista. Recompensas no site são descrições, não comandos Minecraft.
6. Preparar recepção HTTPS assinada, eventos idempotentes, snapshots versionados, rejeição de conteúdo atrasado e reenvio após reinicialização. Não alegar conexão ativa antes de instalar o adaptador Fabric.
7. Atualizar navegação e verificar filtros, páginas, persistência e recusas de acesso.

## Banco de dados
Migração aditiva: `site_content`, `user_roles`, `server_installations`, `pokemon_catalog`, `minecraft_players`, `player_stats`, `player_collection`, `player_activities`, `achievements`, `player_achievements`, `sync_receipts`. Cada tabela recebe privilégios explícitos e RLS. `site_state` permanece arquivada sem acesso público. O conteúdo não competitivo existente é copiado, sem criar jogadores fictícios. Índices nas relações e nas consultas; funções de sincronização acessíveis apenas ao serviço autorizado.

## Dependências externas
Versões exatas de Minecraft/Fabric/Cobblemon/Cobbleverse e mods/datapacks; exportação do catálogo efetivamente carregado; adaptador Fabric compilado para essas versões; segredo compartilhado; conta autorizada para administração. Esses pontos ficam pendentes sem simulação.
