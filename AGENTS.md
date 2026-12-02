# Instruções do MetroLiveTime para agentes

Este ficheiro contém as regras globais do repositório. Cada área pode ter o seu próprio `AGENTS.md` com regras específicas, que prevalecem dentro dessa área.

O agente principal decide se executa a tarefa diretamente ou se delega. Não existe routing obrigatório.

## Mapa do repositório

| Área | Pasta | Regras específicas |
| --- | --- | --- |
| Aplicação web (Next.js) | `apps/web/` | `apps/web/AGENTS.md` |
| Servidor e integrações externas | `apps/web/src/server/` | `apps/web/src/server/AGENTS.md` |
| Route Handlers | `apps/web/src/app/api/` | `apps/web/src/app/api/AGENTS.md` |
| Configuração e dados das redes | `apps/web/src/app/lib/metro/` | `apps/web/src/app/lib/metro/AGENTS.md` |
| Base de dados e edge functions | `supabase/` | `supabase/AGENTS.md` |
| Scripts de setup e worktrees | `scripts/` | — |
| CI e automação do GitHub | `.github/` | — |
| Conhecimento de domínio | `.agents/domain/` | `.agents/domain/metro-networks.md` (Lisboa vs Porto) |
| Políticas transversais | `.agents/policies/` | ver abaixo |
| Agentes e skills | `.claude/agents/`, `.claude/skills/` | ver abaixo |

Cada `AGENTS.md` de área tem um `CLAUDE.md` ao lado com `@AGENTS.md`, para ser carregado também pelo Claude Code.

## Políticas transversais

Ler a política aplicável antes de executar a tarefa:

- Implementação e qualidade do código: `.agents/policies/code-quality.md`
- Code review: `.agents/policies/code-review.md`
- Branches, worktrees e commits: `.agents/policies/git-workflow.md`
- Pull Requests: `.agents/policies/github-prs.md` (modelo em `.github/pull_request_template.md`)
- Issues: `.agents/policies/github-issues.md` (modelos em `.github/ISSUE_TEMPLATE/`)

As políticas referenciadas são obrigatórias quando aplicáveis. Em caso de conflito, prevalecem as regras mais específicas do diretório da alteração, como `apps/web/AGENTS.md`.

## Agentes especializados

Os agentes abaixo guardam conhecimento específico do MetroLiveTime. Usá-los quando acrescentarem valor:

- `reviewer`: revisão read-only de correção, contratos, regressões, segurança e diferenças entre Lisboa e Porto.
- `integration_guardian`: revisão read-only de integrações externas, cache e segredos. Usar quando a alteração tocar em `apps/web/src/app/api`, `apps/web/src/server`, Supabase ou fornecedores externos.
- `test_auditor`: executa `npm test` e `npm run check` e identifica lacunas de cobertura, sem alterar código.

Para uma revisão completa das alterações, usar a skill `/metro-quality-review`, que lança os três agentes em paralelo e consolida os findings.

Quando houver delegação, dar a cada agente uma tarefa delimitada, contexto suficiente e resultado esperado, e nunca permitir que agentes diferentes editem simultaneamente os mesmos ficheiros.

## Regras globais de segurança

- Nunca expor credenciais, tokens, chaves, sessões ou dados pessoais.
- Validar sempre dados provenientes de utilizadores, APIs, ficheiros ou serviços externos.
- Não executar comandos destrutivos, fazer deploy, fazer push, fazer merge ou alterar dados reais sem autorização explícita.
- Preservar alterações não relacionadas com a tarefa.
- Fazer apenas alterações necessárias, pequenas e fáceis de rever.
- Não criar commits diretamente na `main`.
- Não afirmar que uma tarefa foi validada, testada ou corrigida sem executar as verificações correspondentes.

## Resultado final

A resposta final deve ser curta e factual. Deve indicar:

- o que foi feito;
- que agentes foram utilizados e para quê, se algum;
- ficheiros principais alterados;
- validações executadas e respetivo resultado;
- o que não foi possível validar;
- limitações, riscos ou decisões importantes.

Quando não for possível concluir uma parte da tarefa, indicar claramente o motivo, sem esconder a limitação.
