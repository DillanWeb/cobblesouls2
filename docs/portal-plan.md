# Plano por etapas — CobbleSouls

## Prioridade atual — segurança antes de novas funcionalidades
O documento de website e integração recebido em 30/11/2026 é referência para as próximas etapas, não uma autorização para recriar o site, mudar a identidade visual ou restaurar Liga, Nations e Rank. Reutilizar a estrutura e os dados existentes. As etapas abaixo são planejamento; autenticação de jogadores e vinculação ainda precisam ser implementadas e verificadas.

1. **Autenticação real:** cadastro, confirmação de e-mail, login, logout, recuperação de senha e proteção das páginas privadas. Preservar a autenticação administrativa existente. Antes de escrever novos fluxos de autenticação, confirmar os dados de perfil necessários. Não liberar funcionalidades dependentes de identidade sem validar a sessão no servidor.
2. **Banco e permissões:** revisar o esquema atual e planejar migrações aditivas para perfis de contas, vínculo com jogadores e solicitações temporárias. Manter papéis separados dos perfis, acesso privado por padrão e gameplay sem escrita pelo navegador. Códigos devem ser armazenados somente como hash; o banco deve garantir unicidade e consumo atômico.
3. **Vinculação real:** gerar códigos no servidor com validade de 10 minutos, uso único e limites de geração/tentativas persistentes. A confirmação deve chegar exclusivamente do mod autenticado e identificar o UUID usado na instalação. Nickname digitado, consulta de skin ou login no site não comprovam posse do personagem. Uma conta não pode consumir o código de outra; impedir vínculos concorrentes para a mesma identidade no mesmo servidor.
4. **Segurança da integração:** autenticação por servidor, HTTPS, HMAC, validação de payload, proteção contra replay, idempotência, limites persistentes e auditoria sem credenciais ou códigos em logs. Em offline-mode, exigir uma sessão autenticada pelo mecanismo de login do servidor antes de aceitar o comando: apenas entrar com um nickname não prova posse. Se essa garantia não existir, bloquear a confirmação até a integração suportá-la. Não afirmar propriedade de conta Microsoft a partir de um vínculo offline.
5. **Validação antes da expansão:** testar recuperação de senha, isolamento entre duas contas, acesso negado a visitantes, código expirado/reutilizado, confirmação sem assinatura, concorrência e leitura do vínculo confirmado no site. Só declarar a vinculação concluída depois de executar o comando em um servidor real e reler o resultado com a conta correta. Novos painéis e funcionalidades de gameplay ficam depois dessas verificações.

### Dependências e limites desta etapa
O comando `/cobblesouls link` do documento é um requisito para o mod, não uma funcionalidade já comprovada. A conexão depende do adaptador Fabric, versões/mods instalados, configuração privada do segredo e confirmação do mecanismo de autenticação usado pelo Minecraft. Enquanto isso, mostrar conexão pendente, sem jogadores, vínculos ou estatísticas inventados. Microsoft OAuth é opcional, não requisito para contas alternativas.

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
