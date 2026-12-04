# Política de design (liquid glass)

A interface do MetroLiveTime usa um estilo de vidro translúcido ("liquid glass") sobre uma grelha com brilhos nas cores das linhas. O estilo só se mantém coerente se todas as alterações usarem as mesmas peças. Esta política aplica-se a quem implementa e a quem revê alterações visuais em `apps/web/src/app/` e complementa `.agents/policies/responsive-ui.md`.

## Quando se aplica

- Alterações a ficheiros `.css`, a classes usadas para estilo ou a componentes com impacto visual.
- Novos componentes, páginas ou estados (erro, vazio, carregamento).
- Não se aplica a alterações exclusivamente de servidor, Route Handlers, Supabase, testes ou documentação.

## Onde vive o estilo

| Ficheiro | Conteúdo |
| --- | --- |
| `apps/web/src/app/styles/foundation.css` | Tokens base (cores, tipografia) e elementos HTML |
| `apps/web/src/app/styles/layout.css` | Estrutura, navegação e componentes partilhados |
| `apps/web/src/app/styles/glass.css` | Camada `glass`: tokens de vidro, superfícies, brilhos e afinações de contraste |
| `apps/web/src/app/styles/layers.css` | Ordem da cascata: `foundation, components, features, responsive, refinements, glass` |
| CSS de cada página | Layout específico da página |

- Mudanças visuais transversais (superfícies, raios, sombras, controlos) vão para a camada `glass`. Esta camada é a última da cascata, por isso não é preciso aumentar a especificidade nem usar `!important`.
- Layout específico de uma página continua no CSS dessa página.
- Não usar `!important` em código novo.

## Superfícies

Antes de criar um fundo, contorno ou sombra, escolher a superfície correspondente. Não inventar fundos novos.

| Uso | Fundo | Contorno | Raio | Desfoque |
| --- | --- | --- | --- | --- |
| Painel principal (`.results`) | `--glass-bg` | `--glass-border` | `--glass-radius-panel` (24 px; 18 px em mobile) | Sim (`--glass-blur`) |
| Barra de navegação (desktop e cabeçalho mobile) | `--glass-bg` | `--glass-border` | `--glass-radius-bar` (22 px) | Sim (`--glass-blur`) |
| Tab bar mobile | `--glass-bg` | `--glass-border` | Cápsula (`999px`) | Sim (`--glass-blur`) |
| Cartão dentro de um painel | `--glass-bg-soft` | `--glass-border` | `--glass-radius-card` (18 px) | Não |
| Campo de formulário | `--glass-bg-soft` + `--glass-input-shadow` | `--glass-border` | `--radius` (14 px) | Não |
| Botão secundário, filtro, ícone | `--glass-bg` | `--glass-border` | Cápsula (`999px`) | Não |
| Ação principal e estado ativo | `--glass-active-bg` + `--glass-active-shadow` | `--glass-active-border` | Cápsula (`999px`) | Não |
| Sobreposição (diálogo, menu, lista de sugestões, detalhes por cima do mapa) | `--glass-bg-overlay` (opaco) | `--glass-border` | `--glass-radius-card` | Não |
| Avisos (`.notice`) | `--notice-bg` | `--notice-border` | `--radius` | Não |
| Controlos por cima do mapa | Vidro quase opaco no tema escuro (já definido em `.network-map`) | — | Cápsula | Não |

Regras:

- Tudo o que fica por cima de outro conteúdo (diálogos, menus, listas de sugestões) usa `--glass-bg-overlay`, que é opaco. Nunca `--panel` nem `--chrome`, que são translúcidos: o conteúdo de baixo apareceria entre os rótulos. Mesmo 94-98% de opacidade deixava ver o texto grande da página através do diálogo de favoritos em mobile.
- Um estado ativo (`.active`) de um controlo de vidro tem de redefinir o fundo com `--glass-active-bg`; caso contrário, a regra de vidro apaga-o e o texto claro fica sobre vidro claro.
- Desfoque (`backdrop-filter`) só nos painéis principais, na navegação e na tab bar.
- Nos painéis que contêm outros elementos, o vidro (fundo e desfoque) vai num `::before` e nunca no próprio painel: um elemento com `backdrop-filter` (ou `filter`, `transform`) passa a ser a referência dos descendentes `position: fixed`, e um diálogo ou menu fixo dentro dele deixa de ficar preso ao ecrã. O painel precisa de `position` (relative ou sticky) e `isolation: isolate`; ao passar de `static` para `relative`, anular qualquer `top`/`left` herdado de uma versão `sticky`. Em cartões e controlos encarece o scroll em telemóveis sem ganho visível.
- Vidro por cima de conteúdo claro e variável (mapa, imagens) tem de ser quase opaco no tema escuro, senão o texto fica sobre cinzento médio.
- `--surface` é opaco de propósito, porque também é usado em traços e preenchimentos de SVG no mapa. Não o tornar translúcido.
- O brilho de fundo (`body::before`) usa as cores da rede atual através de `data-network` no `<main>`. Uma rede nova tem de definir as suas `--glow-*` em `glass.css`.

## Cor do texto

| Token | Uso |
| --- | --- |
| `--ink` | Texto principal e títulos |
| `--muted` | Texto secundário e descrições |
| `--subtle` | Rótulos pequenos (eyebrows, legendas de dados) |
| `--live-ink` | Texto verde de estado ("ao vivo", "tempo real", tempos a chegar) |
| `--notice-ink` | Texto de aviso, incluindo tempos laranja ("em breve") em tamanho pequeno |

- `--ok`, `--warn`, `--blue`, `--yellow`, `--green`, `--red` e as cores `.porto-*` servem para pontos, barras, ícones e texto grande. Não usar em texto pequeno sem medir o contraste.
- Não criar cinzentos novos: escolher entre `--ink`, `--muted` e `--subtle`.
- Uma cor fixa (hex) em CSS novo precisa de um comentário com o motivo. Preferir sempre um token com versão para os dois temas.

## Contraste

- Mínimo WCAG AA: **4.5:1** para texto normal e **3:1** para texto grande (≥ 24 px, ou ≥ 18.66 px em negrito).
- Um texto que encolhe num breakpoint pode deixar de ser "grande" e passar a precisar de 4.5:1. Exemplo real: os tempos de partida a 17 px em mobile.
- Texto em controlos desativados está isento.
- Estes valores foram afinados em conjunto e não se alteram isoladamente. Se algum mudar, medir de novo os dois temas:
  - `--glass-bg` (opacidade dos painéis);
  - `--glow-strength` (intensidade dos brilhos);
  - `--subtle` (claro e escuro).

### Medir

Com o servidor de desenvolvimento ligado (`pnpm dev`), correr a partir da raiz:

```sh
pnpm check:contrast
```

O script abre cada página nos viewports obrigatórios e nos dois temas, percorre a página inteira, lê a cor real por trás de cada texto (já com vidro, brilhos e grelha) e falha se algum texto ficar abaixo do mínimo. Opções em `node scripts/check-contrast.mjs --help`; por exemplo, `--pages /lisboa/mapa --themes dark` para medir só uma página.

Antes da primeira utilização numa máquina, instalar o browser: `pnpm exec playwright install chromium`.

Limitações a ter em conta:

- Mede o que está no ecrã ao carregar a página. Separadores fechados (por exemplo, Localização e Acessibilidade da estação), menus e estados de erro ou vazio não são medidos; verificar à mão quando a alteração os tocar.
- Os tempos de partida mudam a cada minuto. Um estado (por exemplo, um tempo "em breve") pode não aparecer numa execução; quando a alteração tocar nesses estados, correr de novo ou confirmar à mão.
- Textos tapados por outro elemento (como a navegação fixa durante o scroll) são ignorados, porque não é o texto que se vê.

## Checklist para qualquer alteração visual

1. Usar a superfície e os tokens desta política; nada de fundos, raios ou cinzentos novos.
2. Pôr regras transversais na camada `glass` e regras de página no CSS da página.
3. Respeitar os breakpoints e viewports de `.agents/policies/responsive-ui.md`.
4. Verificar Lisboa e Porto, nos temas claro e escuro.
5. Correr `pnpm check:contrast` e reportar o resultado. Se não foi possível correr, dizê-lo explicitamente.
6. Em desenvolvimento, o service worker pode servir CSS antigo. Se uma alteração não aparecer, remover o registo do service worker nas ferramentas do browser.

## Revisão

O revisor confirma que a alteração respeita esta política. São findings, por exemplo:

- `P1`: texto abaixo do contraste mínimo, ou vidro translúcido por cima de conteúdo variável que torne texto ilegível.
- `P2`: fundo, raio, sombra ou cinzento novo fora dos tokens; `!important` em código novo; `backdrop-filter` fora dos painéis principais, da navegação e da tab bar; cor fixa sem justificação; `pnpm check:contrast` não executado ou não reportado.
