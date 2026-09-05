# Política de Issues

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
