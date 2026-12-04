# Supabase

Regras para `supabase/`. Complementam o `AGENTS.md` da raiz.

## Estrutura

- `migrations/`: migrations SQL com o formato `AAAAMMDDHHMMSS_descricao.sql`.
- `functions/monitor-interruptions/`: edge function em Deno que monitoriza o estado das linhas de Lisboa e envia notificações web push.
- `config.toml`: configuração local do projeto e das functions.

## Migrations

- Nunca editar uma migration já existente; qualquer alteração ao esquema é feita numa migration nova.
- Preferir alterações aditivas. Remoções de tabelas ou colunas e alterações destrutivas exigem autorização explícita e devem ser indicadas como breaking change.
- Ativar Row Level Security em todas as tabelas novas do schema `public`.
- Preferir restrições (`check`, `not null`, `unique`) na base de dados para validar dados recebidos de clientes.
- Nunca aplicar migrations nem executar SQL contra o projeto remoto sem autorização explícita.

## Edge functions

- `monitor-interruptions` tem `verify_jwt = false` e protege-se com o cabeçalho `x-cron-secret`; manter essa verificação antes de qualquer operação.
- Ler segredos apenas com `Deno.env.get` e nunca os registar em logs nem os devolver em respostas.
- `web-push-dispatch.ts` é testado por `apps/web/tests/server/web-push-dispatch.test.ts`; manter o módulo sem dependências exclusivas do Deno para continuar testável pelo Vitest.
- O resto da function não é validado pelo CI; indicar esta limitação quando for alterado.
- Não fazer deploy de functions sem autorização explícita.
