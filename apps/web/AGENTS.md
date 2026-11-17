# TypeScript e estilo de código

Estas regras aplicam-se à criação, alteração e refatoração de código TypeScript dentro de `apps/web`.
Complementam o `AGENTS.md` da raiz. Em caso de conflito, prevalecem as instruções deste ficheiro para este âmbito.

## Type safety e TypeScript estrito

- Evitar `any` sempre que possível. Para valores externos de tipo desconhecido, usar `unknown` e fazer narrowing antes da utilização.
- Evitar type assertions (`as Type`) quando o tipo puder ser inferido ou validado corretamente. Não usar casts apenas para silenciar erros.
- Preferir tipos explícitos quando aumentarem a segurança ou compreensão e aproveitar a inferência quando o tipo for óbvio.
- Manter o modo estrito do TypeScript e não desativar opções de segurança apenas para fazer o código compilar.
- Tratar explicitamente valores que possam ser `null` ou `undefined` e evitar non-null assertions (`!`) sem uma garantia lógica clara.
- Preferir optional chaining quando for apropriado.

Evitar:

```ts
function parseUser(data: any): User {
  return data as User;
}
```

Preferir validação e narrowing:

```ts
function parseUser(data: unknown): User {
  // Validar e restringir o tipo antes de devolver o valor.
}
```

## Tipos, interfaces e unions

- Criar tipos reutilizáveis quando representarem conceitos reais da aplicação e evitar estruturas duplicadas em vários ficheiros.
- Usar `interface` principalmente para objetos extensíveis.
- Usar `type` para unions, intersections, aliases e tipos compostos.
- Evitar tipos desnecessários para valores triviais.
- Preferir unions a `string` quando existir um conjunto conhecido de possibilidades.
- Usar generics apenas quando preservarem informação de tipos ou proporcionarem reutilização real.
- Usar utility types como `Partial`, `Required`, `Pick`, `Omit`, `Readonly`, `Record`, `ReturnType` e `Parameters` quando forem apropriados.

```ts
interface User {
  id: string;
  name: string;
  active: boolean;
}

type Status = "pending" | "active" | "disabled";
```

## Funções e fluxo de controlo

- Dar a cada função uma responsabilidade clara e evitar funções excessivamente grandes.
- Evitar parâmetros booleanos cujo significado não seja claro.
- Usar nomes que indiquem o que a função faz e evitar retornos excessivamente genéricos.
- Não declarar explicitamente o retorno quando a inferência for clara, exceto em APIs públicas ou quando melhorar a segurança.
- Preferir `async/await` a cadeias extensas de `.then()` quando melhorar a legibilidade.
- Preferir early returns quando reduzirem nesting.
- Não criar variáveis intermédias sem necessidade, salvo quando acrescentarem significado.
- Em conjuntos fechados de possibilidades, tratar todos os casos e usar exhaustive checking quando fizer sentido.

```ts
function handleStatus(status: Status) {
  switch (status) {
    case "pending":
      return handlePending();
    case "active":
      return handleActive();
    case "disabled":
      return handleDisabled();
    default: {
      const exhaustiveCheck: never = status;
      return exhaustiveCheck;
    }
  }
}
```

## Tratamento de erros e dados externos

- Não ignorar erros silenciosamente nem usar blocos `catch` vazios.
- Preservar contexto útil ao lançar novos erros.
- Não assumir que um erro capturado é uma instância de `Error`.
- Tratar dados de APIs, pedidos HTTP, `localStorage`, cookies, formulários, bases de dados, ficheiros e variáveis de ambiente como potencialmente inválidos.
- Validar os dados externos com as ferramentas já existentes no projeto ou através de validação manual.
- Antes de adicionar Zod, Valibot, ArkType ou outra dependência, confirmar se o projeto já possui uma solução equivalente.

```ts
catch (error: unknown) {
  if (error instanceof Error) {
    console.error(error.message);
  }
}
```

## Imutabilidade e coleções

- Preferir `const` a `let`; usar `let` apenas quando existir reatribuição real.
- Preferir `map`, `filter`, `find`, `some`, `every` e `reduce` quando tornarem a intenção mais clara.
- Não substituir loops imperativos quando a versão declarativa for menos legível ou adequada.

```ts
const activeUsers = users.filter((user) => user.active);
```

## Legibilidade e formatação

Priorizar, por esta ordem:

1. correção;
2. simplicidade;
3. legibilidade;
4. manutenção.

- Não reduzir código apenas para diminuir o número de linhas.
- Manter expressões simples numa só linha quando continuarem legíveis.
- Dividir expressões quando ultrapassarem significativamente a largura, tiverem muitos argumentos ou lógica complexa, ou quando a divisão melhorar claramente a leitura.
- Usar aproximadamente 100–120 caracteres por linha, sem sacrificar a legibilidade.
- Manter method chains curtas numa linha e dividir chains extensas ou complexas.
- Deixar o formatter controlar detalhes mecânicos e não reformatar ficheiros inteiros por causa de uma alteração pequena.
- Seguir a configuração efetiva do projeto. Na ausência de configuração, `printWidth: 120`, semicolons e aspas simples são apenas referências, não motivo para reformatação cosmética.

Preferir:

```ts
const activeUserNames = users.filter((user) => user.active).map((user) => user.name);
const user = await getUserById(userId);
```

Dividir apenas chains suficientemente complexas:

```ts
const users = response.data
  .filter((user) => user.active)
  .filter((user) => user.emailVerified)
  .sort((firstUser, secondUser) => firstUser.name.localeCompare(secondUser.name))
  .map((user) => ({
    id: user.id,
    name: user.name,
  }));
```

## Condições e early returns

- Evitar condições excessivamente compactas ou difíceis de interpretar.
- Preferir early returns quando reduzirem indentação.

```ts
if (!user) return;
if (!user.active) return;

processUser(user);
```

## Naming

- Usar nomes descritivos e evitar abreviações pouco claras.
- Usar `camelCase` em variáveis e funções, `PascalCase` em tipos, interfaces e classes, e `UPPER_SNAKE_CASE` em constantes globais.
- Evitar palavras redundantes nos nomes.
- Dar normalmente a booleanos nomes que indiquem pergunta ou estado, como `isActive`, `hasPermission`, `canEdit` e `shouldRefresh`.

## Magic values e comentários

- Extrair números e strings para constantes quando representarem um conceito relevante, forem reutilizados ou precisarem de contexto.
- Não transformar valores triviais em constantes quando isso prejudicar a leitura.
- Usar comentários para explicar decisões, limitações, workarounds ou razões de negócio que o código não torne evidentes.
- Não adicionar comentários que apenas repitam o código.

```ts
const MAX_RETRIES = 5;

if (retryCount > MAX_RETRIES) {
  // ...
}
```

## Abstrações e dependências

- Não criar abstrações prematuramente.
- Evitar helpers usados uma única vez sem benefício claro, wrappers desnecessários, interfaces sem necessidade, classes para lógica simples, factories para objetos triviais e generics excessivamente complexos.
- Extrair abstrações quando existir reutilização real ou benefício arquitetural concreto.
- Não adicionar dependências externas quando JavaScript, TypeScript, APIs nativas ou ferramentas já existentes resolverem o problema de forma simples.
- Verificar se o projeto já possui uma dependência equivalente antes de adicionar outra.

## Imports e ESLint

- Remover imports não utilizados e preferir imports claros e diretos.
- Evitar imports excessivamente profundos quando existir uma API pública apropriada.
- Manter aliases consistentes com o projeto.
- Não desativar regras ESLint apenas para remover um warning; corrigir primeiro a causa.
- Uma desativação localizada requer uma razão concreta e compreensível.

```ts
import { getUser } from "@/lib/users";
```

## Framework e código existente

- Seguir primeiro as convenções de Next.js, React e das restantes ferramentas efetivamente utilizadas.
- Não aplicar uma preferência genérica de TypeScript quando contrariar uma convenção oficial do framework ou a configuração do projeto.
- Antes de introduzir um padrão, observar a estrutura existente, reutilizar helpers e tipos disponíveis e respeitar o naming e a organização atuais.
- Não introduzir uma arquitetura nova para resolver uma alteração pequena.

## Refactoring e código gerado por agentes

- Preservar o comportamento existente durante refactorings, salvo indicação explícita em contrário.
- Fazer alterações mínimas, evitar renomeações massivas e manter APIs públicas compatíveis.
- Não criar ficheiros, abstrações, comentários ou documentação desnecessários.
- Não modificar partes não relacionadas nem reformatar ficheiros inteiros devido a uma alteração pequena.
- Uma tarefa pequena deve produzir um diff pequeno sempre que possível.

## Regra geral

Quando existirem várias soluções equivalentes, escolher a que combine:

```text
menos complexidade
+ melhor legibilidade
+ melhor type safety
+ menos código desnecessário
+ maior consistência com o projeto existente
```

O objetivo é produzir TypeScript correto, simples, legível, previsível e fácil de manter, não o código mais sofisticado possível.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
