# Portal CobbleSouls
- [x] Implementar cadastro, login, recuperação, 2FA (TOTP), encerramento de sessões e configurações de conta com sessões reais.
- [x] Implementar solicitações privadas de vinculação e confirmação assinada, com expiração, limites persistentes e auditoria.
- [x] Adicionar área pessoal, endurecer permissões/cabeçalhos e documentar a integração completa para o mod Minecraft (`docs/minecraft-integration.md`).
- [x] Registrar a nova ordem: segurança, autenticação real, banco com acesso privado e vinculação confirmada pelo Minecraft antes de expandir funcionalidades (detalhes em docs/portal-plan.md).
- [x] Remover Liga, Nations e Rank preservando os registros existentes.
- [x] Criar catálogo persistente, filtros e páginas individuais da Pokédex.
- [x] Criar jogadores, perfis públicos, coleção e histórico com privacidade.
- [x] Criar conquistas e administração segura, progresso validado e sem duplicatas.
- [x] Preparar recepção segura e documentar conexão Fabric/Cobblemon.
- [x] Atualizar menu e manter páginas existentes; adicionar eventos, guias, galeria e suporte.
- [x] Verificar páginas públicas no computador/celular, filtros, permissões e painel com conta temporária.
- [ ] Validar gameplay com dados reais: depende da integração Minecraft ativa.
- [ ] Conectar dados reais: depende da lista de mods/versões (o pacote completo supera 1 GB), exportação do catálogo e adaptador Fabric no Minecraft.
- [x] Reservar acesso administrativo para dizinweb@gmail.com após confirmação da conta.
- [ ] Entrar com a conta indicada: depende do primeiro login do proprietário.

- [x] Aplicar o modelo e a imagem enviados nos e-mails de autenticação, preservando os links de segurança.

## Segurança e mod — documento recebido em dezembro de 2026
- [ ] Substituir TOTP por e-mail somente após suporte seguro de autenticação e entrega verificável; domínio ainda aguarda DNS.
- [x] Criar fontes do mod server-side Fabric para Minecraft 1.21.1 / Cobblemon 1.8.4, transporte HMAC, fila persistente e consentimento; compilação inicial e testes Java passaram.
- [x] Adicionar recepção do vínculo iniciado no jogo e desvinculação pessoal, preservando o fluxo existente; código inexistente rejeitado na interface.
- [x] Atualizar contratos de status/perfil e rotação de segredo.
- [x] Corrigir concessão administrativa por identidade não comprovada e validar regras no banco; proprietário mantém acesso no navegador.
- [ ] Recompilar e executar novamente testes Java após o último ajuste de purga de arquivos rejeitados; etapa estacionada ao encerrar a sessão.
- [ ] Resolver dependência domutils vulnerável: htmlparser2 ainda exige a versão antiga; não usar overrides para mascarar o problema.
- [ ] Validar integração real e fluxo de desvinculação: depende de instalar o mod, segredo compartilhado e conta Minecraft real.
- [ ] Disponibilidade de espécies, skins e offline-mode: dependem dos datapacks/Cobbleverse e autenticação realmente instalados.
