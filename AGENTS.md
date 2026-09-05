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

Em cada pedido que implique trabalho no repositório, avaliar primeiro a complexidade:

### Tarefa trivial

Resolver diretamente com o agente principal quando a tarefa for pequena, clara e de baixo risco, ou delegar a `luna_coder` quando isso reduzir claramente o custo ou mantiver o agente principal livre.

Exemplos:

- alteração textual pequena;
- correção localizada e evidente;
- consulta simples de ficheiros;
- ajuste de configuração sem impacto comportamental.

### Tarefa não trivial

Usar `sol_planner` para analisar o pedido e produzir um plano antes de alterar código.

Depois do plano:

1. usar `luna_scout` para mapear o código e recolher evidência;
2. usar `luna_coder` para implementar alterações focadas;
3. usar `luna_tester` para executar ou preparar a validação;
4. usar `sol_reviewer` para rever o resultado final.

Os agentes só devem ser executados em paralelo quando as tarefas forem independentes. Nunca permitir que agentes diferentes alterem simultaneamente os mesmos ficheiros.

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
- Utilizar os nomes `sol_planner`, `luna_scout`, `luna_coder`, `luna_tester` e `sol_reviewer`.
- Não executar o trabalho como uma sequência anónima de chamadas quando a tarefa justificar delegação.
- Manter a delegação visível na atividade de subagentes do Codex sempre que a interface o suporte.
- Considerar a atividade apresentada no menu lateral como a referência visual da delegação efetivamente iniciada, sem afirmar que um agente foi usado quando não foi iniciado.
