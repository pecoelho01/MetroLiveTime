# Política de Pull Requests

## Pull Requests

Todos os Pull Requests devem ser pequenos, focados, fáceis de rever e diretamente relacionados com a tarefa pedida.

### Título

O título do Pull Request deve seguir o formato de **Conventional Commits**:

```text
<type>(<scope>): <descrição>
```

O `scope` é opcional e deve identificar a área principal afetada.

O `type` deve ser escrito em inglês e a descrição em português.

Exemplos:

```text
feat(auth): adicionar autenticação com Google
fix(api): corrigir validação de pedidos
docs(readme): atualizar instruções de instalação
refactor(users): simplificar criação de utilizadores
```

O título deve:

* ser curto e específico;
* começar com um `type` válido;
* usar letras minúsculas;
* utilizar um verbo no infinitivo;
* não terminar com ponto final;
* representar corretamente a alteração principal;
* evitar títulos genéricos como `update`, `changes`, `fix`, `improvements` ou `work in progress`.

### Tipos permitidos

* `feat`: nova funcionalidade
* `fix`: correção de um erro ou comportamento incorreto
* `docs`: alterações exclusivamente relacionadas com documentação
* `style`: alterações de formatação que não afetam o comportamento
* `refactor`: alteração interna sem adicionar funcionalidades nem corrigir erros
* `perf`: melhoria de desempenho
* `test`: adição, alteração ou correção de testes
* `build`: alterações no sistema de build ou em dependências
* `ci`: alterações em pipelines ou integração contínua
* `chore`: tarefas de manutenção
* `revert`: reversão de uma alteração anterior

### Dimensão e âmbito

Cada Pull Request deve conter apenas uma alteração lógica ou um conjunto pequeno de alterações diretamente relacionadas.

O agente deve:

* evitar Pull Requests demasiado grandes;
* evitar misturar funcionalidades diferentes;
* evitar juntar correções de bugs com refatorações não relacionadas;
* evitar alterações cosméticas em ficheiros fora do âmbito;
* não atualizar dependências sem necessidade;
* não incluir ficheiros gerados ou temporários;
* não incluir código de debug;
* não incluir alterações locais de configuração;
* não incluir credenciais, tokens, chaves ou outros segredos;
* dividir a implementação em Pull Requests separados quando existirem alterações independentes.

Uma refatoração necessária para suportar a funcionalidade pode ser incluída, desde que seja pequena, localizada e claramente explicada.

### Descrição

A descrição deve ser curta e estruturada. Evitar texto corrido: começar com uma pequena descrição e apresentar o resto em tabelas e listas curtas.

A descrição não deve limitar-se a repetir o título.

### Modelo de descrição

```markdown
## Resumo

Uma a três frases: qual era o problema, o que foi feito e qual o resultado esperado.

## Alterações

| Área | Alteração | Ficheiros |
| --- | --- | --- |
| Área afetada | O que mudou, numa frase curta | `caminho/ficheiro.ts` |

## Validação

| Verificação | Resultado |
| --- | --- |
| `npm test` | ✅ Passou / ❌ Falhou / ⏭️ Não executado (motivo) |
| `npm run check` | ✅ Passou |

## Riscos e limitações

- Indicar riscos, casos não testados ou limitações conhecidas, ou escrever `Nenhum`.

## Breaking changes

Indicar alterações incompatíveis ou escrever `Nenhum`.

## Issues relacionadas

- Closes #123
```

As secções `Riscos e limitações`, `Breaking changes` e `Issues relacionadas` podem ser removidas quando não tiverem conteúdo relevante. `Resumo`, `Alterações` e `Validação` são obrigatórias.

### Resumo

O resumo deve ser compreensível para alguém que não acompanhou a implementação e ter no máximo três frases.

Exemplo:

```markdown
## Resumo

Os tokens expirados continuavam a ser aceites pela API. Passa a validar-se a data de expiração e a devolver um erro específico.
```

### Tabela de alterações

Cada linha da tabela corresponde a uma alteração relevante e indica:

* **Área**: módulo, funcionalidade ou camada afetada (por exemplo, `API`, `UI`, `Lisboa`, `Porto`, `Testes`, `Docs`, `Agentes`);
* **Alteração**: o que mudou, numa frase curta;
* **Ficheiros**: os ficheiros principais afetados, em `code`, separados por `<br>` quando forem vários.

Exemplo:

```markdown
## Alterações

| Área | Alteração | Ficheiros |
| --- | --- | --- |
| Auth | Validar a data de expiração do token | `src/auth/token.ts` |
| Auth | Criar erro específico para tokens expirados | `src/auth/errors.ts` |
| Testes | Cobrir tokens válidos, expirados e inválidos | `src/auth/token.test.ts` |
| Docs | Atualizar documentação da autenticação | `docs/auth.md` |
```

A tabela não deve incluir afirmações vagas como:

```text
| Geral | Código atualizado | ... |
| Geral | Melhorias gerais | ... |
| Geral | Correções diversas | ... |
```

### Testes e validação

A secção de validação deve indicar exatamente o que foi executado e o respetivo resultado, em tabela.

Exemplo:

```markdown
## Validação

| Verificação | Resultado |
| --- | --- |
| `npm test` | ✅ Passou |
| `npm run check` | ✅ Passou |
| Teste manual do fluxo de login com token válido e expirado | ✅ Comportamento esperado |
```

O agente nunca deve afirmar que os testes passaram sem os ter executado.

Quando não for possível executar uma verificação, deve indicar isso claramente:

```markdown
| `npm test` | ⏭️ Não executado: o ambiente não possui a base de dados necessária |
```

Não utilizar expressões ambíguas como:

```text
- Deve funcionar
- Parece correto
- Testes provavelmente passam
```

### Testes

Quando o Pull Request altera comportamento, deve incluir testes adequados sempre que o projeto possuir infraestrutura de testes.

Os testes devem:

* cobrir o comportamento principal;
* cobrir casos limite relevantes;
* cobrir cenários de erro;
* reproduzir o erro corrigido, quando aplicável;
* validar o comportamento esperado e não detalhes internos desnecessários;
* ser determinísticos;
* não depender de ordem de execução;
* não depender de serviços externos quando puderem ser isolados;
* não ser alterados apenas para esconder uma implementação incorreta.

Caso não sejam adicionados testes, a descrição deve explicar o motivo.

### Revisão antes da abertura

Antes de criar ou atualizar um Pull Request, o agente deve rever:

* todas as alterações incluídas;
* todos os ficheiros modificados;
* o diff completo;
* o título;
* a descrição;
* os testes adicionados ou alterados;
* os comandos de validação executados;
* possíveis alterações acidentais;
* possíveis dados sensíveis;
* compatibilidade com o código existente;
* documentação afetada;
* breaking changes.

O agente deve confirmar que:

* o Pull Request resolve o pedido original;
* não contém alterações não relacionadas;
* não contém logs temporários;
* não contém código comentado;
* não contém ficheiros de cache;
* não contém artefactos de build;
* não contém segredos;
* não contém conflitos por resolver;
* não reduz a qualidade ou cobertura dos testes;
* não introduz dependências desnecessárias.

### Estado do Pull Request

O Pull Request deve ser criado como `draft` quando:

* a implementação ainda não estiver concluída;
* existirem testes por adicionar;
* existirem decisões pendentes;
* for necessária validação adicional;
* ainda não estiver pronto para revisão final.

Um Pull Request não deve ser marcado como pronto enquanto existirem:

* testes relevantes a falhar;
* conflitos por resolver;
* comentários importantes por tratar;
* código temporário;
* tarefas essenciais incompletas;
* verificações obrigatórias pendentes ou com erro.

### Issues relacionadas

Quando existir uma issue associada, ela deve ser mencionada na descrição.

Para fechar automaticamente uma issue após o merge:

```text
Closes #123
```

Para apenas indicar uma relação:

```text
Relates to #123
```

O agente não deve inventar números de issues nem associar issues que não estejam relacionadas com a alteração.

### Breaking changes

Qualquer alteração incompatível deve ser claramente indicada no título ou na descrição.

Exemplo de título:

```text
feat(api)!: alterar estrutura da resposta de utilizadores
```

Exemplo na descrição:

```markdown
## Breaking changes

O campo `user_name` foi substituído por `username`.

Os consumidores da API devem atualizar o acesso ao campo antes de utilizar esta versão.
```

O agente deve também indicar:

* APIs afetadas;
* formatos alterados;
* configurações removidas ou renomeadas;
* migrações necessárias;
* impacto esperado;
* instruções de atualização, quando aplicável.

### Dependências e migrações

Quando o Pull Request adicionar ou atualizar dependências, deve explicar:

* a dependência alterada;
* o motivo da alteração;
* o impacto no projeto;
* possíveis riscos;
* alterações no ficheiro de lock;
* validações realizadas.

Quando incluir uma migração de base de dados, deve explicar:

* o que a migração altera;
* se a alteração é reversível;
* o impacto em dados existentes;
* se existe risco de perda de dados;
* se requer indisponibilidade;
* como efetuar rollback.

Migrações destrutivas ou irreversíveis não devem ser executadas sem autorização explícita.

### Screenshots e evidências

Alterações visuais devem incluir screenshots ou outra evidência adequada sempre que possível.

As evidências devem mostrar:

* o estado anterior, quando relevante;
* o novo comportamento;
* diferentes estados da interface;
* erros ou validações;
* comportamento responsivo, quando aplicável;
* modo claro e escuro, caso ambos sejam suportados.

Não devem ser incluídos dados pessoais, credenciais ou informação sensível nas imagens.

### Feedback de revisão

Ao receber comentários de revisão, o agente deve:

* analisar cada comentário individualmente;
* distinguir pedidos obrigatórios de sugestões;
* corrigir problemas válidos;
* responder quando uma sugestão não for aplicada;
* explicar decisões técnicas de forma objetiva;
* não ignorar comentários sem justificação;
* não resolver conversas antes de a alteração estar concluída;
* voltar a executar os testes relevantes depois das correções;
* evitar introduzir alterações não relacionadas durante a revisão.

Quando discordar de um comentário, deve explicar o motivo com base no comportamento esperado, arquitetura existente ou requisitos do projeto.

### Atualizações ao Pull Request

Ao adicionar novos commits a um Pull Request, o agente deve verificar se:

* o título continua correto;
* a descrição continua atualizada;
* a lista de alterações reflete o estado atual;
* os testes indicados continuam válidos;
* novos riscos foram documentados;
* foram introduzidos breaking changes;
* screenshots ou exemplos precisam de atualização.

A descrição do Pull Request deve representar o estado final da branch, não apenas a primeira versão da implementação.

### Merge

O agente não deve fazer merge sem autorização explícita do utilizador.

Antes do merge, deve confirmar que:

* as verificações obrigatórias passaram;
* as revisões necessárias foram aprovadas;
* não existem conflitos;
* a branch está atualizada conforme as regras do projeto;
* o Pull Request não está em modo `draft`;
* a descrição está atualizada;
* não existem comentários importantes por resolver.

O agente não deve:

* ignorar proteções da branch;
* fazer force push sem autorização;
* alterar a estratégia de merge sem autorização;
* fazer merge de um Pull Request com testes a falhar;
* fazer merge apenas para verificar se a alteração funciona.

### Estratégia de merge

O agente deve respeitar a estratégia definida pelo repositório.

Quando não existir uma regra explícita:

* preferir `squash merge` para Pull Requests pequenos e focados;
* utilizar `merge commit` quando for importante preservar a estrutura dos commits;
* utilizar `rebase merge` apenas quando estiver alinhado com as práticas do projeto.

A mensagem final do merge deve ser clara e seguir a convenção de commits do projeto.

### Instruções para agentes

O agente pode preparar:

* o título;
* a descrição;
* a lista de alterações;
* a secção de validação;
* a referência a issues;
* o Pull Request em modo `draft`.

O agente não deve, sem autorização explícita:

* publicar um Pull Request;
* alterar revisores;
* adicionar ou remover labels;
* associar milestones;
* fechar issues;
* marcar um Pull Request como pronto;
* fazer merge;
* eliminar a branch;
* fazer force push;
* ignorar verificações obrigatórias.

Antes de publicar um Pull Request, o agente deve apresentar ao utilizador:

* o título proposto;
* a descrição proposta;
* a branch de origem;
* a branch de destino;
* um resumo dos commits incluídos;
* os testes executados;
* quaisquer riscos ou limitações conhecidos.
