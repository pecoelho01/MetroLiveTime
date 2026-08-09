
## Code Review Rules

### Fluxo de revisão do MetroLiveTime

- Em reviews de Pull Requests efetuadas pelo Codex, ler e aplicar `.agents/skills/metro-quality-review/SKILL.md` antes de avaliar o diff.
- Aplicar o modo específico para Code Review no GitHub definido nessa skill; a invocação da review autoriza a publicação do relatório no próprio Pull Request.
- Manter a revisão read-only e reportar apenas findings com localização e evidência verificável.

### Correção e regressões

- Preservar `apps/web/src/app/lib/metro/config.ts` como fonte das diferenças entre Lisboa e Porto.
- Não tratar os tempos estimados do Porto como dados em tempo real; verificar alterações comuns nas duas redes ou restringi-las explicitamente a uma delas.

### Cobertura de comportamento

- Exigir testes para alterações de comportamento, incluindo o fluxo principal e os casos limite ou de erro relevantes.
- Não pedir testes para alterações exclusivamente documentais, de configuração interna ou já cobertas por testes equivalentes.

### Integrações externas e segredos

- Nunca expor credenciais, sessões administrativas ou chaves Supabase em componentes cliente ou respostas públicas.
- Manter integrações externas em `apps/web/src/server/` ou nos Route Handlers apropriados, validar respostas antes de as usar e tratar explicitamente timeouts e falhas.
- Preservar a separação entre cache de dados públicos, erros e endpoints administrativos.

### Idioma

- Escrever todos os findings, resumos e recomendações em português europeu.
- Manter nomes de ficheiros, símbolos, comandos e mensagens técnicas no idioma original.

### Formato da review

- Começar com um resumo curto e evitar parágrafos longos.
- Quando existirem vários findings, apresentar primeiro uma tabela com `Prioridade`, `Área`, `Localização` e `Problema`.
- Detalhar depois cada finding com prioridade, ficheiro e linha, comportamento atual, impacto, evidência ou reprodução e correção recomendada.
- Ordenar por prioridade, consolidar duplicados e terminar com as validações executadas e limitações relevantes.
- Quando não existirem problemas e for publicada uma resposta textual, escrever apenas `Sem findings`.

Estas regras orientam o julgamento da revisão. A formatação, o TypeScript e o lint continuam a ser validados pelos comandos determinísticos do projeto.

## Obrigações

### Código

Todo o código produzido ou alterado deve respeitar as seguintes regras:

* Escrever código claro, legível e com estrutura humana.
* Dar prioridade à legibilidade em vez de reduzir o número de linhas.
* Não simplificar o código ao ponto de dificultar a sua leitura, manutenção ou depuração.
* Evitar soluções excessivamente compactas, obscuras ou baseadas em truques difíceis de compreender.
* Evitar abstrações desnecessárias.
* Não criar funções, classes, interfaces ou camadas adicionais sem uma necessidade concreta.
* Não generalizar uma solução apenas com base numa possível necessidade futura.
* Preferir soluções simples, explícitas e adequadas ao problema atual.
* Manter o estilo, arquitetura e convenções já existentes no projeto.
* Não reestruturar partes do projeto que não estejam relacionadas com a tarefa.
* Não alterar código funcional sem uma justificação clara.
* Fazer apenas as alterações necessárias para concluir corretamente o pedido.
* Evitar duplicação relevante de código, sem criar abstrações prematuras.
* Usar nomes claros e descritivos para variáveis, funções, classes, tipos e ficheiros.
* Evitar abreviações pouco evidentes.
* Evitar nomes genéricos como `data`, `value`, `item`, `temp`, `obj` ou `result` quando for possível usar um nome mais específico.
* Manter funções pequenas e focadas numa única responsabilidade.
* Dividir funções extensas quando isso melhorar claramente a compreensão do código.
* Evitar funções demasiado fragmentadas que obriguem o leitor a navegar constantemente entre vários ficheiros.
* Reduzir níveis excessivos de indentação.
* Preferir retornos antecipados quando melhorarem a leitura.
* Tratar erros de forma explícita.
* Não ignorar exceções ou erros silenciosamente.
* Não usar blocos `catch` vazios.
* Não ocultar falhas através de valores por defeito sem uma justificação clara.
* Validar dados recebidos de utilizadores, APIs, ficheiros ou outras fontes externas.
* Não assumir que dados externos estão corretos, completos ou presentes.
* Evitar valores mágicos.
* Extrair constantes quando o valor tiver significado próprio, for reutilizado ou precisar de contexto.
* Não extrair constantes para valores triviais quando isso tornar o código menos legível.
* Adicionar comentários apenas quando explicarem decisões, limitações ou motivos que não sejam evidentes através do código.
* Não adicionar comentários que apenas repitam o que o código já diz.
* Remover código morto, imports não utilizados e comentários desatualizados relacionados com a alteração.
* Não deixar código comentado como alternativa ou histórico.
* Não adicionar dependências externas quando a funcionalidade puder ser implementada de forma simples com as ferramentas já existentes.
* Antes de adicionar uma dependência, verificar se o projeto já possui uma solução equivalente.
* Respeitar as versões de linguagem, bibliotecas e ferramentas definidas pelo projeto.
* Não atualizar dependências sem que isso faça parte da tarefa.
* Não alterar APIs públicas, contratos, formatos de dados ou comportamento existente sem necessidade.
* Preservar compatibilidade com código existente, exceto quando a tarefa exigir explicitamente uma alteração incompatível.
* Identificar claramente qualquer alteração que possa introduzir um breaking change.
* Não introduzir otimizações prematuras.
* Otimizar apenas quando existir uma necessidade identificável ou um problema mensurável.
* Não sacrificar clareza por ganhos de desempenho irrelevantes.
* Considerar segurança, desempenho, acessibilidade e manutenção sempre que forem relevantes para a alteração.

### Qualidade

Antes de considerar uma tarefa concluída, o agente deve:

* Rever todas as alterações realizadas.
* Confirmar que o código responde ao pedido original.
* Verificar se foram introduzidas alterações não relacionadas.
* Verificar erros de sintaxe, tipagem e lógica.
* Executar os testes relevantes disponíveis no projeto.
* Executar o linter, formatter e type checker quando estiverem configurados.
* Corrigir falhas provocadas pelas alterações realizadas.
* Não corrigir falhas antigas e não relacionadas sem autorização.
* Adicionar ou atualizar testes quando existir uma alteração de comportamento.
* Cobrir casos principais, casos limite e cenários de erro relevantes.
* Não alterar testes apenas para fazer uma implementação incorreta passar.
* Confirmar que mensagens de erro são claras e úteis.
* Confirmar que não ficaram logs temporários, código de debug ou credenciais no código.
* Confirmar que ficheiros gerados, caches e artefactos temporários não foram adicionados acidentalmente.

### Consistência

O agente deve analisar o projeto antes de implementar alterações e seguir:

* a estrutura atual de pastas;
* os padrões de arquitetura existentes;
* as convenções de nomes;
* o estilo de código;
* os padrões de tratamento de erros;
* a abordagem usada para testes;
* o sistema de configuração;
* a forma como dependências são utilizadas;
* as decisões técnicas já estabelecidas.

Quando existirem várias soluções possíveis, deve ser escolhida a solução mais consistente com o código existente.

Não deve ser introduzido um novo padrão apenas por preferência pessoal.

### Alterações

As alterações devem ser pequenas, focadas e fáceis de rever.

O agente deve:

* limitar o âmbito da alteração ao pedido;
* evitar refatorações extensas não solicitadas;
* evitar alterações cosméticas em ficheiros não relacionados;
* não renomear ficheiros, símbolos ou pastas sem necessidade;
* não alterar a formatação de ficheiros completos quando apenas algumas linhas precisam de ser modificadas;
* preservar o comportamento atual sempre que não exista indicação para o alterar;
* explicar qualquer decisão relevante que não seja evidente;
* indicar limitações, riscos ou pontos que não foi possível validar.

Quando uma refatoração for necessária para implementar corretamente a tarefa, deve ser mantida o mais pequena e localizada possível.

### Segurança

O agente nunca deve:

* expor palavras-passe, tokens, chaves de API ou outros segredos;
* escrever segredos diretamente no código;
* adicionar credenciais a ficheiros de configuração versionados;
* remover validações de segurança sem autorização explícita;
* desativar autenticação, autorização, proteção CSRF, validação de certificados ou mecanismos equivalentes;
* executar código ou comandos externos sem avaliar o seu impacto;
* confiar diretamente em input externo;
* construir queries, comandos ou caminhos através de concatenação insegura;
* introduzir deliberadamente dependências vulneráveis;
* registar dados pessoais, credenciais ou informação sensível em logs.

Segredos devem ser obtidos através do mecanismo de configuração já utilizado pelo projeto, como variáveis de ambiente ou um gestor de segredos.

### Comandos e ficheiros

Antes de executar comandos, o agente deve avaliar o seu impacto.

O agente não deve executar sem autorização explícita:

* comandos destrutivos;
* eliminações em massa;
* migrações irreversíveis;
* alterações em ambientes de produção;
* `git push`;
* `git rebase`;
* `git reset --hard`;
* `git clean -fd`;
* force push;
* publicação de pacotes;
* deploys;
* comandos que modifiquem dados reais.

O agente não deve modificar ficheiros fora do projeto nem aceder a dados que não sejam necessários para a tarefa.

### Documentação

Quando uma alteração afetar utilização, configuração, instalação, comportamento público ou arquitetura, o agente deve atualizar a documentação relevante.

A documentação deve:

* ser escrita em português claro;
* refletir o comportamento real da implementação;
* incluir exemplos quando forem úteis;
* não documentar funcionalidades inexistentes;
* não manter instruções desatualizadas;
* evitar detalhes internos irrelevantes para o leitor.

Comentários no código não substituem documentação quando a informação for relevante para utilizadores ou programadores do projeto.

### Comunicação

No final de cada tarefa, o agente deve indicar:

* o que foi alterado;
* quais os ficheiros principais modificados;
* que testes ou verificações foram executados;
* se os testes passaram ou falharam;
* o que não foi possível testar;
* eventuais riscos, limitações ou decisões importantes.

O agente não deve afirmar que algo foi testado, validado ou corrigido sem o ter confirmado.

Quando não for possível concluir uma parte da tarefa, deve indicar claramente o motivo, sem esconder a limitação.

## Convenção de branches

As branches criadas por agentes nunca devem começar com o nome do agente que as criou, seja como nome completo ou como prefixo de caminho. Por exemplo, um agente chamado `codex` não pode criar branches chamadas `codex` ou com o prefixo `codex/`.

Os nomes das branches devem ser diretamente descritivos, por exemplo `fix/station-params` ou `refactor-repository-structure`.

## Git worktrees

Quando o Codex fornecer ou criar automaticamente um worktree isolado para uma tarefa, o agente deve utilizá-lo e limitar todas as alterações a esse worktree.

Antes de alterar ficheiros, o agente deve confirmar:

* o worktree atual;
* a branch atual ou o estado de `detached HEAD`;
* o estado do repositório;
* se a branch pretendida está aberta noutro worktree.

O agente deve:

* trabalhar apenas no worktree atribuído à tarefa;
* preservar alterações locais e ficheiros não relacionados;
* criar uma branch descritiva quando estiver em `detached HEAD` e for necessário criar commits;
* respeitar a convenção de nomes de branches definida neste ficheiro;
* indicar claramente em que worktree e branch deixou as alterações.

O agente não deve, sem autorização explícita:

* modificar ficheiros noutro worktree, mesmo que a branch de destino esteja aberta nesse worktree;
* criar manualmente um worktree quando o ambiente já tiver fornecido um adequado;
* mover alterações entre worktrees;
* remover worktrees ou executar `git worktree prune`;
* apagar ou substituir alterações locais existentes;
* criar commits diretamente na `main`.

Quando a branch de destino estiver aberta noutro worktree, o agente deve manter as alterações no worktree atribuído e tratar a integração na branch de destino como um passo separado.

## Convenção de commits

Todos os commits devem seguir a especificação **Conventional Commits**.

### Formato

```text
<type>(<scope>): <descrição>
```

O `scope` é opcional e deve indicar a área do projeto afetada.

Exemplos:

```text
feat(auth): adicionar autenticação com Google
fix(api): corrigir validação de pedidos
docs: atualizar instruções de instalação
```

### Tipos permitidos

* `feat`: nova funcionalidade
* `fix`: correção de um erro ou comportamento incorreto
* `docs`: alterações exclusivamente relacionadas com documentação
* `style`: alterações de formatação que não afetam o comportamento do código
* `refactor`: alteração interna do código sem adicionar funcionalidades nem corrigir erros
* `perf`: melhoria de desempenho
* `test`: adição, alteração ou correção de testes
* `build`: alterações no sistema de build ou em dependências externas
* `ci`: alterações em pipelines ou configurações de integração contínua
* `chore`: tarefas de manutenção que não alteram o código funcional
* `revert`: reversão de um commit anterior

### Regras para a descrição

* Escrever a descrição em português.
* Começar com um verbo no infinitivo.
* Usar letras minúsculas.
* Não terminar com ponto final.
* Ser breve, específico e descrever claramente a alteração.
* Evitar mensagens vagas como `update`, `changes`, `fix stuff` ou `final`.
* Cada commit deve representar uma única alteração lógica.

Exemplos corretos:

```text
feat(profile): permitir alterar a fotografia de perfil
fix(database): impedir criação de utilizadores duplicados
refactor(auth): simplificar validação de tokens
test(api): adicionar testes para pedidos inválidos
chore: atualizar dependências do projeto
```

Exemplos incorretos:

```text
update files
fix stuff
feat: alterações
final commit
```

### Corpo do commit

Quando necessário, adicionar um corpo separado do título por uma linha em branco.

O corpo deve explicar:

* o motivo da alteração;
* decisões técnicas relevantes;
* possíveis efeitos secundários;
* contexto que não seja evidente através do código.

Exemplo:

```text
fix(auth): impedir reutilização de tokens expirados

A validação anterior verificava apenas a assinatura do token.
Foi adicionada a verificação explícita da data de expiração.
```

### Breaking changes

Uma alteração incompatível deve ser indicada com `!` depois do `type` ou do `scope`.

```text
feat(api)!: alterar formato da resposta de utilizadores
```

Também deve ser adicionada uma descrição no corpo:

```text
feat(api): alterar formato da resposta de utilizadores

BREAKING CHANGE: o campo `user_name` foi substituído por `username`.
```

### Instruções para agentes

Antes de criar um commit, o agente deve:

1. Verificar todas as alterações incluídas.
2. Garantir que o commit contém apenas uma alteração lógica.
3. Escolher o `type` e o `scope` adequados.
4. Escrever a descrição em português segundo estas regras.
5. Não criar commits sem autorização explícita do utilizador.
6. Não utilizar `git push`, `git rebase`, `git reset --hard` ou outros comandos destrutivos sem autorização explícita.
7. Nunca alterar commits existentes ou fazer force push sem autorização explícita.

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

A descrição do Pull Request deve explicar claramente:

* o problema ou necessidade;
* a solução implementada;
* as principais alterações;
* como a alteração foi validada;
* riscos ou limitações;
* possíveis breaking changes;
* trabalho que ficou deliberadamente fora do âmbito.

A descrição não deve limitar-se a repetir o título.

### Modelo de descrição

```markdown
## Resumo

Descrever brevemente o objetivo do Pull Request e o resultado principal.

## Alterações

- Indicar as principais alterações realizadas.
- Identificar componentes, módulos ou comportamentos afetados.
- Mencionar decisões técnicas relevantes.

## Validação

- Indicar os testes executados.
- Indicar o resultado do linter, formatter ou type checker.
- Descrever validações manuais relevantes.

## Riscos e limitações

- Indicar possíveis riscos.
- Indicar casos que não foram testados.
- Indicar limitações conhecidas.

## Breaking changes

Indicar alterações incompatíveis ou escrever `Nenhum`.

## Issues relacionadas

- Closes #123
- Relates to #456
```

As secções sem conteúdo relevante podem ser removidas, exceto quando o repositório exigir um modelo fixo.

### Resumo

O resumo deve explicar o objetivo da alteração de forma compreensível para alguém que não acompanhou a implementação.

Deve responder, de forma breve, às seguintes questões:

* Qual era o problema?
* O que foi alterado?
* Qual é o resultado esperado?

Exemplo:

```markdown
## Resumo

Adiciona validação da data de expiração dos tokens de autenticação para impedir que tokens expirados continuem a ser aceites pela API.
```

### Lista de alterações

A lista de alterações deve destacar as modificações relevantes sem descrever cada linha de código.

Exemplo:

```markdown
## Alterações

- Adicionada validação explícita da data de expiração do token.
- Criado um erro específico para tokens expirados.
- Adicionados testes para tokens válidos, expirados e inválidos.
- Atualizada a documentação da autenticação.
```

A lista não deve incluir afirmações vagas como:

```text
- Código atualizado
- Melhorias gerais
- Correções diversas
- Alterações necessárias
```

### Testes e validação

A descrição deve indicar exatamente o que foi executado.

Exemplo:

```markdown
## Validação

- `npm test`
- `npm run lint`
- `npm run typecheck`
- Teste manual do fluxo de login com token válido e expirado
```

O agente nunca deve afirmar que os testes passaram sem os ter executado.

Quando não for possível executar uma verificação, deve indicar isso claramente:

```markdown
## Validação

- `npm run lint` — concluído com sucesso.
- `npm test` — não executado porque o ambiente não possui a base de dados necessária.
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


## Issues

As issues devem ser claras, específicas, reproduzíveis e suficientemente completas para permitir compreender o problema ou pedido sem depender de contexto externo.

Cada issue deve representar um único problema, funcionalidade, melhoria ou tarefa lógica.

### Título

O título deve resumir diretamente o conteúdo da issue.

Formato recomendado:

```text
<type>(<scope>): <descrição>
```

O `type` e o `scope` devem ser escritos em inglês. A descrição deve ser escrita em português.

O `scope` é opcional e deve identificar a área principal afetada.

Exemplos:

```text
bug(auth): sessão termina antes do tempo esperado
feature(profile): permitir alterar a fotografia de perfil
enhancement(api): melhorar mensagens de erro de validação
docs(setup): documentar configuração local
task(database): preparar migração da tabela de utilizadores
```

O título deve:

* ser curto e específico;
* identificar claramente o problema ou objetivo;
* usar letras minúsculas;
* usar um verbo no infinitivo quando representar uma ação;
* não terminar com ponto final;
* evitar linguagem vaga;
* não incluir informação desnecessária;
* não juntar vários pedidos diferentes.

Exemplos incorretos:

```text
problema
bug
não funciona
fazer melhorias
corrigir coisas
update
vários erros na aplicação
```

### Tipos recomendados

* `bug`: comportamento incorreto ou inesperado
* `feature`: nova funcionalidade
* `enhancement`: melhoria de uma funcionalidade existente
* `docs`: alteração ou melhoria de documentação
* `task`: tarefa técnica ou operacional
* `refactor`: reorganização interna sem alteração funcional
* `performance`: problema ou melhoria de desempenho
* `security`: vulnerabilidade ou melhoria de segurança
* `accessibility`: problema ou melhoria de acessibilidade
* `testing`: ausência, melhoria ou correção de testes
* `build`: problema ou alteração no sistema de build
* `ci`: problema ou alteração de integração contínua
* `dependency`: atualização, remoção ou problema numa dependência
* `question`: pedido de esclarecimento técnico ou funcional

O agente deve respeitar os tipos já utilizados no repositório quando existir uma convenção diferente.

### Regra de âmbito

Cada issue deve conter apenas um objetivo principal.

O agente deve evitar criar uma única issue para:

* vários bugs sem relação;
* várias funcionalidades independentes;
* alterações em diferentes áreas sem dependência entre elas;
* tarefas que possam ser desenvolvidas e validadas separadamente;
* listas genéricas de melhorias;
* trabalho futuro sem definição clara.

Quando existirem vários problemas independentes, devem ser criadas issues separadas e relacionadas entre si quando necessário.

### Descrição

A descrição da issue deve fornecer contexto suficiente para permitir:

* compreender o problema ou necessidade;
* perceber o comportamento atual;
* perceber o comportamento esperado;
* reproduzir o problema, quando aplicável;
* avaliar o impacto;
* estimar o trabalho;
* validar quando a issue está concluída.

A descrição não deve limitar-se a repetir o título.

### Modelo geral

```markdown
## Contexto

Explicar o motivo da issue e o contexto necessário para compreender o pedido.

## Problema

Descrever claramente o comportamento atual ou a necessidade identificada.

## Comportamento esperado

Descrever o resultado pretendido.

## Proposta

Descrever uma possível abordagem, caso exista e seja relevante.

## Critérios de aceitação

- [ ] Indicar uma condição verificável.
- [ ] Indicar outra condição verificável.
- [ ] Incluir casos limite relevantes.

## Informação adicional

Adicionar logs, screenshots, referências, limitações ou decisões relevantes.
```

As secções sem conteúdo relevante podem ser removidas.

### Issues de bug

Uma issue de bug deve incluir informação suficiente para reproduzir o problema.

Modelo recomendado:

```markdown
## Resumo

Descrever brevemente o problema.

## Passos para reproduzir

1. Abrir ou executar determinado fluxo.
2. Realizar uma ação específica.
3. Introduzir dados concretos.
4. Observar o resultado.

## Comportamento atual

Descrever o que acontece atualmente.

## Comportamento esperado

Descrever o que deveria acontecer.

## Frequência

Indicar se ocorre sempre, ocasionalmente ou em condições específicas.

## Ambiente

- Sistema operativo:
- Browser ou runtime:
- Versão da aplicação:
- Branch ou commit:
- Dispositivo:
- Configuração relevante:

## Evidências

Adicionar logs, mensagens de erro, screenshots ou vídeos.

## Possível causa

Indicar apenas quando existir evidência suficiente.

## Critérios de aceitação

- [ ] O problema deixa de ocorrer.
- [ ] O comportamento esperado é validado.
- [ ] Existem testes que reproduzem e previnem a regressão.
```

### Passos para reproduzir

Os passos devem ser:

* numerados;
* completos;
* objetivos;
* executáveis por outra pessoa;
* baseados em dados concretos;
* independentes de conhecimento implícito.

Exemplo correto:

```markdown
## Passos para reproduzir

1. Iniciar sessão com um utilizador sem permissões administrativas.
2. Abrir `/admin/users`.
3. Selecionar um utilizador.
4. Clicar em `Eliminar`.
5. Confirmar a operação.
```

Exemplo incorreto:

```markdown
## Passos para reproduzir

1. Entrar na aplicação.
2. Fazer algumas coisas.
3. O erro aparece.
```

### Issues de funcionalidade

Uma issue de nova funcionalidade deve explicar o valor pretendido e não apenas a implementação técnica.

Modelo recomendado:

```markdown
## Contexto

Explicar a necessidade ou oportunidade.

## Objetivo

Descrever o resultado que a funcionalidade deve permitir.

## Utilizadores afetados

Indicar quem beneficia da funcionalidade.

## Comportamento esperado

Descrever o fluxo principal.

## Fora do âmbito

Indicar funcionalidades ou casos que não fazem parte desta issue.

## Critérios de aceitação

- [ ] O utilizador consegue realizar a ação principal.
- [ ] Os erros relevantes são apresentados corretamente.
- [ ] O comportamento respeita permissões e validações.
- [ ] Existem testes adequados.
- [ ] A documentação é atualizada quando necessário.
```

A issue não deve impor detalhes de implementação sem necessidade.

Deve descrever principalmente:

* o problema;
* o objetivo;
* o comportamento;
* as restrições;
* os critérios de conclusão.

### Issues técnicas

Uma issue técnica deve explicar por que motivo o trabalho é necessário.

Exemplos:

* refatorações;
* atualização de dependências;
* melhoria de desempenho;
* migrações;
* dívida técnica;
* alterações de infraestrutura;
* melhoria de testes;
* alterações de CI/CD.

Modelo recomendado:

```markdown
## Contexto técnico

Explicar a situação atual.

## Problema

Descrever a limitação, risco ou custo existente.

## Alteração pretendida

Descrever o resultado técnico desejado.

## Impacto esperado

Explicar o benefício esperado.

## Riscos

Identificar riscos técnicos ou operacionais.

## Critérios de aceitação

- [ ] A alteração está implementada.
- [ ] O comportamento existente é preservado.
- [ ] Os testes relevantes passam.
- [ ] Não existem regressões conhecidas.
- [ ] A documentação técnica é atualizada.
```

### Critérios de aceitação

Os critérios de aceitação devem ser concretos, verificáveis e relacionados com o resultado.

Devem permitir determinar objetivamente se a issue está concluída.

Exemplos corretos:

```markdown
## Critérios de aceitação

- [ ] O utilizador recebe um email após concluir o registo.
- [ ] O link do email expira após 24 horas.
- [ ] Links expirados apresentam uma mensagem clara.
- [ ] O fluxo possui testes automatizados.
```

Exemplos incorretos:

```markdown
## Critérios de aceitação

- [ ] Ficar melhor.
- [ ] Funcionar corretamente.
- [ ] Código limpo.
- [ ] Resolver o problema.
```

Os critérios não devem descrever tarefas internas quando o que importa é o comportamento final.

### Resultado atual e esperado

Em bugs, o comportamento atual e o comportamento esperado devem ser descritos separadamente.

Exemplo:

```markdown
## Comportamento atual

Ao submeter o formulário sem número de telefone, a API devolve um erro `500`.

## Comportamento esperado

A API deve devolver um erro `400` com uma mensagem a indicar que o número de telefone é obrigatório.
```

Evitar descrições como:

```text
Não funciona como devia.
```

### Ambiente

Quando o problema puder depender do ambiente, devem ser incluídas informações como:

* sistema operativo;
* browser;
* dispositivo;
* versão da aplicação;
* versão da linguagem;
* runtime;
* base de dados;
* branch;
* commit;
* configuração relevante;
* flags ativas;
* dependências relacionadas.

O agente não deve inventar dados de ambiente.

Quando alguma informação não estiver disponível, deve deixá-la por preencher ou indicar que não foi fornecida.

### Logs e mensagens de erro

Logs e mensagens de erro devem ser apresentados em blocos de código.

```text
TypeError: Cannot read properties of undefined
    at getUserProfile (...)
```

Antes de incluir logs, o agente deve remover ou ocultar:

* tokens;
* chaves de API;
* palavras-passe;
* cookies;
* dados pessoais;
* endereços privados;
* identificadores sensíveis;
* conteúdo confidencial.

Não devem ser publicados logs completos quando apenas uma parte pequena for relevante.

### Screenshots e vídeos

Screenshots ou vídeos devem ser adicionados quando ajudarem a demonstrar:

* erros visuais;
* fluxos difíceis de descrever;
* diferenças entre o resultado atual e esperado;
* problemas de responsividade;
* problemas de acessibilidade;
* estados temporários;
* comportamento intermitente.

As imagens não devem conter dados pessoais, credenciais ou informação confidencial.

### Informação sensível e vulnerabilidades

Vulnerabilidades de segurança não devem ser publicadas numa issue pública quando isso puder facilitar exploração.

O agente deve:

* verificar se o repositório possui um processo privado de reporte;
* utilizar advisories de segurança quando disponíveis;
* evitar divulgar detalhes de exploração;
* não incluir credenciais reais;
* não publicar provas de conceito perigosas sem autorização;
* limitar a informação ao necessário.

Quando existir dúvida sobre a sensibilidade do problema, deve ser tratado como privado.

### Duplicados

Antes de criar uma issue, o agente deve procurar issues:

* abertas;
* fechadas;
* com títulos semelhantes;
* com mensagens de erro semelhantes;
* relacionadas com o mesmo componente;
* relacionadas com a mesma funcionalidade.

Quando encontrar uma possível duplicação, deve comparar:

* o comportamento;
* os passos de reprodução;
* o ambiente;
* a causa;
* o resultado esperado;
* o âmbito.

O agente não deve criar uma nova issue quando uma issue existente representar corretamente o mesmo problema.

Pode adicionar informação à issue existente, desde que tenha autorização para o fazer.

### Relações entre issues

Quando uma issue depender de outra, essa relação deve ser indicada claramente.

Exemplos:

```text
Blocked by #123
Depends on #123
Related to #123
Follow-up to #123
```

O agente não deve utilizar `Closes`, `Fixes` ou `Resolves` dentro de outra issue como se fosse um Pull Request.

Não deve inventar números de issues.

### Labels

As labels devem refletir o conteúdo real da issue.

Exemplos comuns:

* `bug`
* `feature`
* `enhancement`
* `documentation`
* `security`
* `performance`
* `accessibility`
* `testing`
* `dependencies`
* `backend`
* `frontend`
* `database`
* `api`
* `needs-triage`
* `blocked`
* `good first issue`

O agente deve utilizar apenas labels já existentes no repositório, salvo indicação em contrário.

Não deve criar, adicionar ou remover labels sem autorização explícita.

Não deve classificar uma issue como `good first issue` apenas por parecer pequena. A tarefa deve estar bem definida, ter baixo risco e exigir pouco contexto do projeto.

### Prioridade e severidade

Prioridade e severidade não são equivalentes.

A severidade representa o impacto técnico ou funcional.

A prioridade representa a urgência de resolução.

Exemplo:

* um erro visual numa página principal pode ter baixa severidade e prioridade média;
* uma vulnerabilidade pouco explorável pode ter severidade alta e prioridade alta;
* uma falha rara numa funcionalidade crítica pode ter severidade alta, mesmo com baixa frequência.

O agente não deve atribuir prioridade ou severidade sem contexto suficiente ou sem seguir a convenção do projeto.

Quando necessário, pode sugerir uma classificação com justificação, mas não deve aplicá-la sem autorização.

### Estimativas

O agente não deve apresentar estimativas como garantias.

Quando o projeto utilizar estimativas, estas devem considerar:

* complexidade;
* incerteza;
* dependências;
* testes;
* revisão;
* migrações;
* documentação;
* riscos;
* conhecimento necessário.

A falta de contexto deve ser indicada explicitamente.

### Fora do âmbito

A secção `Fora do âmbito` deve ser utilizada quando existir risco de expandir excessivamente a tarefa.

Exemplo:

```markdown
## Fora do âmbito

- Redesenhar a página de perfil.
- Alterar o sistema de permissões.
- Migrar fotografias existentes.
- Adicionar edição de imagem.
```

Esta secção deve impedir que a issue seja interpretada como um pedido mais amplo do que o necessário.

### Definição de conclusão

Uma issue pode ser considerada concluída quando:

* os critérios de aceitação foram cumpridos;
* a implementação necessária foi integrada;
* os testes relevantes passaram;
* a documentação foi atualizada;
* os riscos conhecidos foram registados;
* não existem tarefas essenciais pendentes;
* o comportamento foi validado;
* o resultado corresponde ao pedido original.

O agente não deve fechar uma issue apenas porque foi criado um Pull Request.

### Fecho de issues

O agente não deve fechar, reabrir ou alterar o estado de uma issue sem autorização explícita.

Antes de sugerir o fecho, deve confirmar:

* que todos os critérios foram cumpridos;
* que o Pull Request relacionado foi integrado;
* que não existem regressões conhecidas;
* que não ficaram tarefas essenciais pendentes;
* que a documentação necessária foi atualizada;
* que o resultado foi validado.

Quando uma issue deixar de ser relevante, o motivo deve ser indicado.

Exemplos:

* resolvida;
* duplicada;
* não reproduzível;
* fora do âmbito;
* comportamento esperado;
* substituída por outra issue;
* não planeada.

### Comentários em issues

Os comentários devem acrescentar informação útil.

Podem incluir:

* novos passos de reprodução;
* logs relevantes;
* confirmação em outro ambiente;
* decisões;
* bloqueios;
* progresso;
* ligação a Pull Requests;
* alterações de âmbito;
* resultados de validação.

O agente deve evitar comentários como:

```text
alguma novidade?
continua a acontecer
+1
também quero
```

Quando confirmar que o problema continua a ocorrer, deve acrescentar contexto:

```markdown
O problema continua a ocorrer na versão `2.4.1`, em Firefox 128, seguindo os passos descritos na issue.
```

### Atualização de issues

A descrição principal deve ser atualizada quando existirem alterações importantes no âmbito ou nos critérios.

O agente deve evitar deixar decisões essenciais apenas em comentários difíceis de encontrar.

Quando atualizar uma issue, deve preservar informação histórica relevante e não apagar contexto sem necessidade.

### Triagem

Durante a triagem, o agente deve verificar:

* se a issue é compreensível;
* se possui informação suficiente;
* se é reproduzível;
* se é duplicada;
* se o âmbito está claro;
* se os critérios de aceitação são verificáveis;
* se existem dependências;
* se existe informação sensível;
* se o tipo sugerido é adequado;
* se pode ser dividida em issues menores.

O agente não deve assumir que a descrição inicial está correta.

Deve distinguir entre:

* sintomas;
* causa provável;
* causa confirmada;
* solução proposta;
* solução validada.

### Instruções para agentes

O agente pode preparar:

* o título;
* a descrição;
* os passos para reproduzir;
* os critérios de aceitação;
* a secção de ambiente;
* a proposta de labels;
* a relação com outras issues;
* uma sugestão de prioridade ou severidade.

O agente não deve, sem autorização explícita:

* publicar uma issue;
* editar uma issue existente;
* fechar ou reabrir uma issue;
* adicionar ou remover labels;
* atribuir responsáveis;
* alterar milestones;
* criar relações com outras issues;
* publicar informação sensível;
* transformar uma discussão numa issue;
* comentar numa issue.

Antes de publicar uma issue, o agente deve apresentar ao utilizador:

* o título proposto;
* a descrição completa;
* o repositório de destino;
* as labels sugeridas;
* a prioridade ou severidade sugerida, quando aplicável;
* possíveis duplicados encontrados;
* informação em falta;
* riscos relacionados com privacidade ou segurança.

O agente nunca deve afirmar que uma issue foi criada, atualizada, fechada ou relacionada sem ter executado e confirmado essa ação.
