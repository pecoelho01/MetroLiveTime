---
name: metro-quality-review
description: Rever alterações do MetroLiveTime com agentes Codex especializados em regressões, testes e integrações externas. Usar quando o utilizador invocar `$metro-quality-review` ou quando o `AGENTS.md` instruir o Codex Code Review no GitHub a aplicar esta skill. Não usar implicitamente noutros casos nem aplicar correções.
---

# Revisão de qualidade do MetroLiveTime

Executar uma revisão read-only da alteração pedida e consolidar apenas findings sustentados por código ou validações executadas.

## Code Review no GitHub

Quando esta skill for carregada pelo Codex Code Review através do `AGENTS.md`:

- considerar o pedido de review, manual ou automático, uma invocação válida da skill;
- aplicar o fluxo, os critérios e a consolidação definidos abaixo, adaptando os passos às capacidades disponíveis nesse ambiente;
- usar os agentes especializados quando essa capacidade estiver disponível, sem impedir a review quando não estiver;
- respeitar as prioridades que a plataforma permite publicar;
- publicar o relatório apenas no Pull Request que originou a review;
- não aplicar a proibição final de publicar comentários ou reviews, que se destina apenas à execução manual da skill fora do GitHub.

## Interpretar o pedido

- Usar `main` como referência base por defeito.
- Em `comparar com <branch>`, usar a referência indicada em vez de `main`.
- Em `rever apenas <ficheiro ou área>`, limitar o diff, a análise e os prompts dos agentes a esse âmbito.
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

Lançar exatamente estes três agentes personalizados em paralelo, passando a todos a mesma referência base, âmbito, lista de ficheiros e contexto mínimo do diff:

- `regression_reviewer`: correção funcional, contratos e diferenças Lisboa/Porto.
- `test_auditor`: cobertura, `npm test` e `npm run check`.
- `integration_guardian`: dados externos, falhas, cache e segredos.

Iniciar cada agente personalizado com `fork_turns="none"`; um fork de histórico completo não é compatível com a seleção de um tipo de agente específico. Não substituir o modelo ou o nível de raciocínio definidos no ficheiro do agente. Incluir no prompt independente de cada agente todas as instruções de tarefa necessárias, a referência base, o âmbito, a lista de ficheiros e o contexto mínimo do diff.

Pedir explicitamente a cada agente que não aplique correções. Esperar pela conclusão dos três antes de consolidar. Se um agente falhar ou não estiver disponível, continuar com os restantes e registar a falha em `Limitações`; não substituir silenciosamente o papel em falta.

## Validar e consolidar

1. Rejeitar findings sem localização e evidência verificável.
2. Confirmar no código ou no output de um comando cada finding restante.
3. Unir findings com a mesma causa raiz e localização, preservando a evidência complementar.
4. Ordenar por prioridade e, dentro da mesma prioridade, por impacto.
5. Não elevar a prioridade apenas porque mais de um agente reportou o mesmo problema.
6. Comparar o estado Git final com o estado inicial. Se surgirem alterações versionadas, reportá-las em `Limitações` e não as reverter sem autorização.

Usar estas prioridades:

- `P0`: risco crítico de segurança, perda de dados ou indisponibilidade generalizada.
- `P1`: bug provável, quebra de contrato ou regressão importante.
- `P2`: lacuna relevante de testes ou robustez.

## Entregar o relatório

Escrever o relatório em português europeu, manter nomes técnicos no idioma original e evitar parágrafos longos.

Quando existirem findings:

1. Começar por `Resumo` com uma a três frases sobre o resultado e o risco global.
2. Apresentar uma tabela com todos os findings:

   | Prioridade | Área | Localização | Problema |
   | --- | --- | --- | --- |

3. Detalhar cada finding separadamente, por ordem de prioridade, com:

- prioridade e título curto;
- ficheiro e linha;
- comportamento atual;
- impacto;
- evidência ou passos de reprodução;
- correção recomendada, sem implementação.

4. Terminar com:

- `Validação`: comandos realmente executados e respetivos resultados.
- `Limitações`: agentes, verificações ou ambientes indisponíveis.

Consolidar findings duplicados antes de construir a tabela e usar a mesma descrição curta na tabela e no detalhe correspondente.

Se não houver findings válidos, começar por `Sem findings` e incluir apenas `Validação` e `Limitações` quando tiverem conteúdo relevante. Não incluir secções vazias, não alterar código, não criar commits nem fazer push. Fora do Code Review no GitHub, não publicar comentários ou reviews.
