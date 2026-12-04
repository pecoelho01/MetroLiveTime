# Política de código e qualidade

Estas obrigações aplicam-se a quem implementa alterações. As regras de revisão estão em `.agents/policies/code-review.md` e as regras globais de segurança e o formato da resposta final estão no `AGENTS.md` da raiz.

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
* Evitar código repetido: quando a mesma lógica aparecer duas ou mais vezes, extraí-la para uma função com um nome claro, sem criar abstrações prematuras.
* Usar nomes claros e descritivos para variáveis, funções, classes, tipos e ficheiros.
* Evitar abreviações pouco evidentes.
* Evitar nomes genéricos como `data`, `value`, `item`, `temp`, `obj` ou `result` quando for possível usar um nome mais específico.
* Manter funções pequenas e focadas numa única responsabilidade, com um máximo de 40 a 50 linhas.
* Dividir uma função quando precisar de comentários para separar "secções" internas.
* Limitar as funções a um máximo de 5 parâmetros. Acima disso, agrupar os parâmetros num objeto com um tipo nomeado.
* Manter na mesma linha os parâmetros e argumentos de funções, chamadas, arrays, objetos, imports e tipos quando forem curtos e simples, por exemplo `function formatTime(date: Date, locale: string)`. Só partir em várias linhas quando a linha ficar demasiado longa (cerca de 100 caracteres) ou quando os elementos forem complexos, como callbacks, objetos aninhados ou tipos extensos.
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

Complementa as regras globais de segurança do `AGENTS.md` da raiz. O agente nunca deve:

* escrever segredos diretamente no código;
* adicionar credenciais a ficheiros de configuração versionados;
* remover validações de segurança sem autorização explícita;
* desativar autenticação, autorização, proteção CSRF, validação de certificados ou mecanismos equivalentes;
* executar código ou comandos externos sem avaliar o seu impacto;
* construir queries, comandos ou caminhos através de concatenação insegura;
* introduzir deliberadamente dependências vulneráveis;
* registar dados pessoais, credenciais ou informação sensível em logs.

Segredos devem ser obtidos através do mecanismo de configuração já utilizado pelo projeto, como variáveis de ambiente ou um gestor de segredos.

### Comandos e ficheiros

Antes de executar comandos, o agente deve avaliar o seu impacto.

Concretizando a regra global do `AGENTS.md` da raiz, o agente não deve executar sem autorização explícita:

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
