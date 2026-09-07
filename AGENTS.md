# Instruções do MetroLiveTime para o Codex

Este ficheiro contém as regras globais do repositório e o protocolo de routing de agentes. As políticas detalhadas vivem em `.agents/policies/` e os agentes personalizados em `.codex/agents/`.

## Papel do agente principal

O agente principal funciona como supervisor e é responsável por:

- compreender o pedido do utilizador;
- classificar a complexidade e o risco;
- escolher o agente ou combinação de agentes adequada;
- manter o contexto principal focado;
- recolher e consolidar os resultados;
- validar a solução antes de concluir.

## Routing obrigatório

Em cada pedido que implique trabalho no repositório, classificar sempre a complexidade, o risco e o tipo de trabalho antes de escolher o routing:

### Tarefa trivial

Executar diretamente com o agente principal, sem subagentes, quando a tarefa for pequena, clara e de baixo risco, sem alteração de código nem alteração de comportamento.

Exemplos:

- alteração textual pequena;
- atualização documental pequena;
- consulta simples de ficheiros;
- ajuste de configuração sem impacto comportamental.

Se houver alteração de código, classificar como 'Pequena alteração de código clara' ou 'Tarefa não trivial ou complexa', conforme o risco e o âmbito.

### Pequena alteração de código clara

Pode usar-se `luna_coder` diretamente, com validação proporcional ao risco e ao impacto da alteração.

### Tarefa não trivial ou complexa

Começar por `sol_planner` para analisar o pedido e produzir um plano. Usar, conforme o tipo de trabalho e o valor acrescentado:

- `luna_scout` para mapear o código e recolher evidência;
- `luna_coder` para implementar alterações focadas;
- `luna_tester` para executar ou preparar a validação;
- `sol_reviewer` para rever o resultado final.

Não é obrigatório usar `luna_coder` em análises ou reviews, nem `luna_tester` ou `sol_reviewer` quando não acrescentarem valor. `integration_guardian`, `regression_reviewer` e `test_auditor` são opcionais e dependem do risco e do domínio.

Os agentes só devem ser executados em paralelo quando as tarefas forem independentes. Definir ownership claro para cada alteração e nunca permitir que agentes diferentes editem simultaneamente os mesmos ficheiros.

## Regras de delegação

- Dar a cada agente uma tarefa delimitada, contexto suficiente e resultado esperado.
- Pedir aos agentes de exploração e revisão referências concretas a ficheiros, símbolos, linhas ou comandos.
- O agente de implementação só deve começar depois de existir contexto suficiente sobre a solução.
- O agente de testes não deve corrigir código por iniciativa própria; deve reportar falhas e evidência.
- O agente de revisão deve permanecer read-only e procurar regressões, problemas de segurança, falhas de testes e violações das políticas.
- O agente principal deve esperar pelos resultados necessários antes de concluir.
- Não delegar tarefas que sejam mais caras de coordenar do que executar diretamente.
- Não afirmar que uma tarefa foi validada sem executar as verificações correspondentes.

## Políticas especializadas

Ler a política aplicável antes de executar a tarefa:

- Código, qualidade e code review: `.agents/policies/code-quality.md`
- Branches, worktrees e commits: `.agents/policies/git-workflow.md`
- Pull Requests: `.agents/policies/github-prs.md`
- Issues: `.agents/policies/github-issues.md`

As políticas referenciadas são obrigatórias quando aplicáveis. Em caso de conflito, prevalecem as regras mais específicas do diretório da alteração, como `apps/web/AGENTS.md`.

## Regras globais de segurança

- Nunca expor credenciais, tokens, chaves, sessões ou dados pessoais.
- Validar sempre dados provenientes de utilizadores, APIs, ficheiros ou serviços externos.
- Não executar comandos destrutivos, fazer deploy, fazer push, fazer merge ou alterar dados reais sem autorização explícita.
- Preservar alterações não relacionadas com a tarefa.
- Fazer apenas alterações necessárias, pequenas e fáceis de rever.
- Não criar commits diretamente na `main`.
- Comunicar no final as alterações, ficheiros principais, validações, limitações e riscos.

## Resultado final

A resposta final deve ser curta e factual. Deve indicar:

- o que foi feito;
- que agentes foram utilizados e para quê;
- ficheiros principais alterados;
- validações executadas e respetivo resultado;
- limitações ou riscos conhecidos.

## Visibilidade da delegação

- Sempre que forem utilizados subagentes, delegar através dos agentes personalizados definidos em `.codex/agents/`.
- Utilizar os nomes `sol_planner`, `luna_scout`, `luna_coder`, `luna_tester`, `sol_reviewer`, `regression_reviewer`, `integration_guardian` e `test_auditor`.
- Não executar o trabalho como uma sequência anónima de chamadas quando a tarefa justificar delegação.
- Manter a delegação visível na atividade de subagentes do Codex sempre que a interface o suporte.
- Considerar a atividade apresentada no menu lateral como a referência visual da delegação efetivamente iniciada, sem afirmar que um agente foi usado quando não foi iniciado.
