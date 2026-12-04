# Route Handlers

Regras para `apps/web/src/app/api/`. Complementam `apps/web/AGENTS.md` e `apps/web/src/server/AGENTS.md`.

## Responsabilidade

- Manter os Route Handlers finos: declarar `export const runtime = "nodejs"` e delegar num controller de `@/server/features/<feature>/`.
- Não colocar aqui lógica de negócio, pedidos a fornecedores externos nem leitura de segredos.
- Quando o handler tiver lógica própria, envolvê-la em `try/catch` e devolver erros com `errorResponse`.

```ts
import { getLineStatusController } from "@/server/features/line-status/line-status.controller";

export const runtime = "nodejs";

export const GET = getLineStatusController;
```

## Contratos

- Estes endpoints são usados pela interface; alterar o formato da resposta, os códigos de erro ou os parâmetros exige atualizar também quem os consome e os testes.
- Validar parâmetros de caminho, query string e corpo antes de os usar e responder `400` a pedidos inválidos.
- Para endpoints descontinuados, responder `410` com uma mensagem clara em vez de os remover sem aviso.

## Cache e endpoints administrativos

- Usar cache público apenas em respostas de sucesso com dados públicos; erros usam sempre `no-store`.
- Endpoints `admin-*` verificam a sessão com `hasValidSession` antes de qualquer outra operação e nunca usam cache público.
- Endpoints que escrevem dados aplicam validação de origem, rate limit e limite de tamanho do corpo.
