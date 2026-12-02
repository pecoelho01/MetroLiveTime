---
name: metro-quality-review
description: Rever alterações do MetroLiveTime com três agentes especializados em regressões, testes e integrações externas. Usar quando o utilizador invocar `/metro-quality-review` ou pedir explicitamente uma revisão de qualidade. Não usar implicitamente noutros casos nem aplicar correções.
---

# Revisão de qualidade do MetroLiveTime

Executar uma revisão read-only da alteração pedida e consolidar apenas findings sustentados por código ou validações executadas.

## Interpretar o pedido

- Usar `main` como referência base por defeito.
- Em `comparar com <branch>`, usar a referência indicada em vez de `main`.
- Em `rever apenas <ficheiro ou área>`, limitar o diff, a análise e os prompts dos agentes a esse âmbito.
- Em `agentes: <lista>`, lançar apenas os agentes indicados. Este argumento é usado pela skill `metro-implement` com a lista escolhida pelo routing de `.agents/policies/delegation.md`.
- Tratar referências e caminhos recebidos como argumentos isolados e devidamente citados; nunca interpolar input do utilizador como código shell.

## Preparar a revisão

1. Confirmar o repositório, worktree, branch e estado com comandos Git read-only.
2. Guardar o resultado inicial de `git status --short` para verificar isolamento no fim.
3. Validar a referência base como commit com `git rev-parse --verify --end-of-options`.
4. Se a referência não existir, parar e indicar claramente qual referência falhou.
5. Recolher, sem modificar o repositório:
   - commits e diff entre a base e `HEAD`;
   - alterações staged e unstaged;
   - ficheiros untracked, sem ler ficheiros ignorados;
   - lista final de ficheiros no âmbito.
6. Se não houver alterações no âmbito, manter a execução dos agentes para validar o estado e esperar um relatório `Sem findings`.

Não criar branches temporárias, commits, stashes, patches aplicados ou outros artefactos para simular cenários.

## Delegar em paralelo

Por defeito, lançar estes três agentes de `.claude/agents/` em paralelo. Com `agentes: <lista>`, lançar apenas os indicados. Passar a todos a mesma referência base, âmbito, lista de ficheiros e contexto mínimo do diff:

- `reviewer`: correção funcional, contratos, segurança e diferenças Lisboa/Porto.
- `test_auditor`: cobertura, `npm test` e `npm run check`.
- `integration_guardian`: dados externos, falhas, cache e segredos.

Iniciar cada agente com o respetivo `subagent_type` e sem fork do histórico. Não substituir o modelo nem o esforço definidos no ficheiro do agente. Incluir no prompt independente de cada agente todas as instruções de tarefa necessárias, a referência base, o âmbito, a lista de ficheiros e o contexto mínimo do diff.

Pedir explicitamente a cada agente que não aplique correções. Esperar pela conclusão de todos os agentes lançados antes de consolidar. Se um agente falhar ou não estiver disponível, continuar com os restantes e registar a falha em `Limitações`; não substituir silenciosamente o papel em falta.

## Validar e consolidar

1. Rejeitar findings sem localização e evidência verificável.
2. Confirmar no código ou no output de um comando cada finding restante.
3. Unir findings com a mesma causa raiz e localização, preservando a evidência complementar.
4. Ordenar pelas prioridades de `.agents/policies/code-review.md` e, dentro da mesma prioridade, por impacto.
5. Comparar o estado Git final com o estado inicial. Se surgirem alterações versionadas, reportá-las em `Limitações` e não as reverter sem autorização.

## Entregar o relatório

Seguir a secção `Formato da review` de `.agents/policies/code-review.md`:

1. Começar por `Resumo` com uma a três frases sobre o resultado e o risco global.
2. Apresentar a tabela `Prioridade | Área | Localização | Problema`, usando a mesma descrição curta na tabela e no detalhe correspondente.
3. Detalhar cada finding por ordem de prioridade.
4. Terminar com `Validação` (comandos realmente executados e resultados) e `Limitações` (agentes, verificações ou ambientes indisponíveis).

Se não houver findings válidos, começar por `Sem findings` e incluir apenas `Validação` e `Limitações` quando tiverem conteúdo relevante. Não incluir secções vazias, não alterar código, não criar commits, não fazer push e não publicar comentários ou reviews.
