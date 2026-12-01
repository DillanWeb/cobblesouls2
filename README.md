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

## Cadastro e login

O site centraliza o acesso em `/auth`. Os atalhos `/login` e `/register`
abrem a opção correspondente. O login e o cadastro funcionam sem o Minecraft.

Na configuração do Supabase Auth do ambiente publicado:

- Exija confirmação de e-mail e configure o envio de mensagens. O login por
  e-mail deve permanecer bloqueado até que o endereço seja confirmado.
- Aplique o mínimo de 12 caracteres na política do Supabase. A validação do
  formulário pode ser contornada por chamadas diretas ao provedor.
- Cadastre as URLs HTTPS exatas de `/auth` e `/reset-password` de cada domínio
  autorizado para o portal. Preserve os callbacks já usados por Google e Lovable.
- Use os limites do Supabase Auth para reduzir abuso de cadastro, login e envio
  de e-mail. Caso habilite CAPTCHA, integre o desafio nos formulários antes de
  colocar a política em produção.

O fluxo PKCE precisa do navegador e da origem que iniciaram a solicitação.
Para testar no Lovable, abra o preview em uma aba própria antes de pedir o
e-mail. Links antigos gerados antes da mudança devem ser solicitados novamente.
Depois de redefinir a senha, o site solicita revogação global das sessões.
Tokens de acesso já emitidos podem continuar válidos até a expiração.

Valide no ambiente publicado com duas contas de teste. Confirme que uma conta
sem e-mail verificado não acessa a área privada, que cada conta só lê seus
dados, e que links de recuperação expirados ou usados não aceitam nova senha.
