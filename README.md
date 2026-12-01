# CobbleSouls

SERVIDOR ESTA AI
carregue

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://cobblesouls2.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fa85c692-fbd1-48fc-9208-1034601d16c9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Autenticação

O portal usa o mesmo Supabase Auth para `/login`, `/register`, `/auth` e
recuperação. Google e Lovable usam a integração OAuth do projeto Lovable.
As rotas privadas verificam a conta e as operações protegidas validam a
sessão e o e-mail confirmado no backend. As políticas RLS isolam perfis,
pedidos de vínculo e conexões. Administradores autorizados podem auditar
conexões conforme a política do portal.

### Variáveis

| Variável | Local |
| --- | --- |
| `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` | Configuração pública injetada no build pelo Lovable. |
| `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` | Runtime do servidor para verificar sessões e executar consultas com RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Segredo do runtime, necessário para a exclusão da conta. Nunca use o prefixo `VITE_`. |
| `VITE_TURNSTILE_SITE_KEY` | Site Key pública do Cloudflare Turnstile, injetada no build. |
| `TURNSTILE_SECRET_KEY` | Segredo usado pelo Supabase CLI local. No ambiente hospedado, configure o segredo no Supabase Auth. |

O Client Secret de Google, quando necessário, fica no provedor gerenciado
de autenticação. Nenhum segredo deve ser adicionado ao Git ou ao navegador.

### Supabase Auth e Turnstile

1. No Cloudflare, crie um widget Turnstile do tipo **Managed**. Autorize o
   domínio do site e os hosts exatos de preview usados para teste. Use chaves
   separadas para produção e desenvolvimento.
2. No Supabase Auth, habilite **CAPTCHA protection**, escolha **Turnstile**
   e informe a Secret Key do widget. O Supabase valida o token no servidor
   para login com senha, cadastro e solicitação de recuperação. O navegador
   envia o token uma vez e exibe um novo desafio depois de cada tentativa.
3. Configure `VITE_TURNSTILE_SITE_KEY` no ambiente de build do Lovable.
   Sem essa chave os formulários por e-mail ficam indisponíveis. Ative o
   CAPTCHA no Supabase antes de disponibilizar o fluxo com o widget, pois
   o código do portal não altera a configuração do serviço hospedado.
4. Exija confirmação de e-mail, configure SMTP, defina senha mínima de
   8 caracteres e confira os limites de requisições e envio de mensagens
   na página de **Rate Limits** do Supabase Auth. Mantenha a rotação de
   refresh tokens. A política no provedor também vale para requisições
   diretas ao Auth, independentemente do formulário.
5. Em **URL Configuration**, ajuste a Site URL para o domínio publicado
   e permita as URLs HTTPS exatas de `/auth` e `/reset-password`.
   Preserve os callbacks já usados por Google e Lovable. Para PKCE, abra
   o link no navegador e na origem que iniciaram a solicitação.
6. Aplique as migrações pendentes do diretório `drizzle/migrations` na
   ordem do journal, inclusive `0007_secure_account_deletion`. O provedor
   hospedado precisa receber a migração antes de habilitar a exclusão no
   site. O `supabase/config.toml` descreve a configuração local do CLI.

### Google OAuth

Mantenha o Google habilitado no provedor gerenciado do Lovable. Para usar
credenciais próprias onde o projeto permite configurá-las, no Google Auth
Platform crie um cliente **Web application**, use os domínios autorizados
e registre exatamente o callback mostrado pelo provedor responsável
pela troca do código. Se o Google estiver diretamente sob Supabase Auth,
o callback padrão é `https://<project-ref>.supabase.co/auth/v1/callback`.
Cadastre o Client ID e o Client Secret nesse provedor. Em fase de teste
do Google, inclua as contas autorizadas na tela de consentimento.

### Validação após configurar

- Confirme que uma tentativa direta de senha sem token é rejeitada pelo
  Supabase por CAPTCHA, inclusive com uma conta de teste válida.
- Cadastre uma conta de teste sob seu controle, confirme o e-mail, entre,
  saia e confira que `/conta` redireciona para o login. Repita com uma
  segunda conta e valide a separação de perfis e solicitações.
- Solicite recuperação, abra o link no mesmo navegador, troque a senha e
  confira login com a senha nova. O portal solicita logout global após a
  troca. Tokens de acesso emitidos podem seguir válidos até expirar.
- Teste Google pelo botão existente e confira a sessão após o retorno.
- Em homologação, exclua uma conta descartável com login por senha ou
  OAuth realizado nos últimos cinco minutos. A exclusão remove o usuário
  do Auth, o perfil, o vínculo e os pedidos, e anonimiza a auditoria
  correspondente. A operação recusa contas com papel administrativo.


### Entrega de e-mails de confirmação

O assunto é **Confirme sua conta CobbleSouls**. O HTML fica em
`supabase/templates/confirmation.html`. O Supabase CLI lê o template e a
política local pelo `supabase/config.toml`. O ambiente hospedado precisa
receber essas configurações pelo painel correspondente.

1. Confirme qual backend atende o Preview antes de mudar qualquer configuração.
   Se compartilhar o backend com produção, faça a validação em um ambiente
   de teste isolado. Em um Supabase gerenciado diretamente, abra **Authentication
   → Email → SMTP Settings** e confira o provedor. No Lovable Cloud, verifique
   **More → Emails**, **More → Users** e **More → Settings → Logs**.
2. Se usar o SMTP padrão do Supabase hospedado, confirme se o destinatário faz
   parte da equipe do projeto. O serviço padrão restringe os destinatários e
   tem uma cota baixa. Para endereços externos, configure SMTP próprio.
3. Para usar Resend, verifique o domínio remetente em **Resend → Domains**
   com os registros DNS indicados pelo painel. Gere uma API Key restrita a
   envio e ao domínio. No **SMTP Settings** do Supabase de teste, habilite
   **Custom SMTP** e configure host `smtp.resend.com`, porta `465`, usuário
   `resend` e a chave de envio no campo **Password**. Use **CobbleSouls**
   como nome e um remetente do domínio verificado. A chave fica só no painel.
   Desabilite a reescrita de links de rastreamento para mensagens de autenticação.
4. No painel de templates de autenticação, abra **Confirm signup**, use o
   assunto acima e copie o HTML mantendo `{{ .ConfirmationURL }}`.
   Em **URL Configuration**, autorize a URL HTTPS do Preview com `/auth`.
   Preserve o callback de recuperação e os callbacks OAuth.
5. No provedor de teste, mantenha a confirmação de e-mail e o Turnstile ativos,
   defina senha mínima de 8 caracteres e verifique os limites de envio. O
   projeto local usa um intervalo de 60 segundos entre solicitações de e-mail.
6. Com uma conta descartável, compare o horário da ação no Preview com os
   **Auth Logs** do Supabase. Verifique a geração de mensagem no log do
   provedor e o estado de entrega, depois confira a caixa de entrada ou spam.
   Abra o link no mesmo navegador e origem em que solicitou o cadastro ou
   reenvio. Confirme a conta, faça login e repita o teste com **Reenviar e-mail
   de confirmação** após o intervalo do provedor.

O portal confirma o recebimento da solicitação pelo Auth. A confirmação de
entrega vem do provedor e da caixa de entrada. Registre apenas código de erro,
horário e status de entrega, sem compartilhar a URL de confirmação.

## Supabase CLI e histórico do banco

A configuração do CLI está em `supabase/config.toml`. Use `supabase/migrations/` para alterações SQL que devam entrar no fluxo GitHub do Supabase.

- `supabase/migrations/` contém duas migrações históricas da tabela `site_state`.
- `drizzle/migrations/` contém sete migrações da estrutura atual, incluindo a substituição de `site_state`, as permissões do portal, contas, vinculação Minecraft, heartbeat e exclusão de conta. Consulte `drizzle/migrations/meta/_journal.json` para a ordem registrada.

O GitHub do Supabase aplica os arquivos de `supabase/migrations/`. Em um banco vazio, os dois arquivos históricos sozinhos deixam o esquema legado, com permissões de escrita em `site_state`. Antes de ativar o deploy automático, reconcilie o journal do Drizzle com o histórico efetivamente aplicado ao banco de destino. Preserve a ordem e inclua cada alteração no fluxo escolhido uma única vez.

A preparação do repositório não cria vínculo com um Supabase remoto. Mantenha o deploy automático desativado até concluir a revisão do histórico.
