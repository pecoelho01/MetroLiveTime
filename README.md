# MetroLiveTime

MetroLiveTime é uma aplicação web para consultar rapidamente os próximos metros e planear viagens nas redes do Metro de Lisboa e do Metro do Porto.

O projeto combina uma interface simples com dados operacionais, pesquisa por estação, estado das linhas, mapa da rede e um planeador de viagem orientado para percursos de metro.

## Funcionalidades

- Consulta dos próximos metros por estação.
- Suporte para Metro de Lisboa e Metro do Porto.
- Tempos em tempo real no Metro de Lisboa.
- Horários estimados no Metro do Porto.
- Estado das linhas do Metro de Lisboa.
- Planeador de viagem com origem, destino e recomendações de percurso.
- Sugestão da estação mais próxima através da localização do utilizador.
- Favoritos, modo escuro e instalação como PWA.
- Informação de localização, acessibilidade e saídas úteis para algumas estações.
- Histórico global de interrupções, recolhido mesmo sem visitantes no site.

## Como funciona

O frontend editável está em `src/`. Cada separador tem um documento próprio em `src/pages/`,
enquanto o cabeçalho, a navegação, os alertas e a lista de scripts vivem em `src/partials/`.

`npm run build` junta os partials, escolhe os JavaScript e CSS necessários para cada página,
calcula automaticamente uma versão de cache e gera o resultado final em `public/`. Por isso,
os ficheiros em `public/` não devem ser editados diretamente.

As chamadas às APIs externas passam pelo backend local ou pelas serverless functions em `api/`. Isto evita expor credenciais no browser e centraliza a integração com serviços externos.

Para o Metro de Lisboa, a aplicação usa credenciais OAuth para obter tempos de espera em tempo real. O servidor gera e renova o access token automaticamente quando `METRO_CONSUMER_KEY` e `METRO_CONSUMER_SECRET` estão definidos.

## APIs e fontes

- Tempos de espera do Metro de Lisboa: `https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1/tempoEspera/Estacao/{codigo}`
- Estado das linhas do Metro de Lisboa: `https://app.metrolisboa.pt/status/getLinhas.php`
- Pesquisa de locais: OpenStreetMap / Nominatim
- Saídas e referências de acessibilidade: fontes públicas integradas no projeto

O Metro do Porto é apresentado com base em dados e intervalos estimados incluídos na aplicação.

## Requisitos

- Node.js 18 ou superior
- Credenciais da API do Metropolitano de Lisboa, caso queiras tempos reais em Lisboa

## Instalação

```bash
npm install
```

## Execução local

```bash
npm start
```

Por omissão, a aplicação fica disponível em:

```text
http://localhost:4173
```

Também podes usar:

```bash
npm run dev
```

Para gerar apenas o frontend:

```bash
npm run build
```

## Verificação do código

O projeto usa apenas as ferramentas incluídas no Node.js:

```bash
npm run check
npm test
```

`check` valida a sintaxe de todos os ficheiros JavaScript. Os testes cobrem o servidor local,
o encaminhamento para cada página, respostas de erro, validação das integrações e interpretação do estado dos elevadores.

## Variáveis de ambiente

Para usar credenciais permanentes da aplicação:

```bash
METRO_CONSUMER_KEY=consumer_key_aqui
METRO_CONSUMER_SECRET=consumer_secret_aqui
```

Em Windows PowerShell:

```powershell
$env:METRO_CONSUMER_KEY="consumer_key_aqui"
$env:METRO_CONSUMER_SECRET="consumer_secret_aqui"
npm start
```

Para testar com um token temporário:

```bash
METRO_API_TOKEN=token_aqui npm start
```

Variáveis opcionais:

```bash
HOST=127.0.0.1
PORT=4173
```

Para consultar o histórico global de interrupções:

```bash
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=chave_secreta_do_servidor
```

`SUPABASE_SECRET_KEY` é usada apenas pelas funções do backend e nunca deve ser incluída no frontend.

## Histórico global de interrupções

Os ficheiros em `supabase/` criam as tabelas, as funções SQL e a Edge Function que observa o estado das quatro linhas. A função considera interrupção apenas mensagens que indiquem circulação interrompida, suspensa, parada, encerrada ou fora de serviço; condicionamentos e atrasos não contam como interrupções.

Configuração inicial:

```bash
npx supabase login
npx supabase link --project-ref yqjizvzqpzkrxvlowpnq
npx supabase db push
npx supabase functions deploy monitor-interruptions
```

O segundo ficheiro de migração cria automaticamente um Cron Job que invoca a Edge Function `monitor-interruptions` a cada minuto (`* * * * *`). A chamada é protegida por um segredo exclusivo guardado nos Secrets e no Vault do Supabase. O histórico começa no momento da primeira execução e não reconstrói eventos anteriores.

## Deploy na Vercel

O projeto está preparado para deploy na Vercel:

- o frontend é gerado de `src/` para `public/` durante o build;
- as rotas `/api/...` existem como serverless functions em `api/`;
- as credenciais são configuradas como environment variables;
- `vercel.json` define a configuração necessária para publicar a aplicação.

Na Vercel, define as seguintes variáveis em **Project Settings > Environment Variables**:

```bash
METRO_CONSUMER_KEY=consumer_key_aqui
METRO_CONSUMER_SECRET=consumer_secret_aqui
```

Depois faz o deploy normalmente através do GitHub ou da Vercel CLI.

## Estrutura do projeto

```text
.
├── api/                         # Entradas serverless usadas em produção
├── lib/
│   ├── http-client.js           # Pedidos HTTP às fontes externas
│   ├── http-response.js         # Respostas JSON e erros da API
│   ├── interruption-summary.js  # Resumo global de interrupções
│   ├── location.js              # Geocodificação, moradas e saídas
│   ├── metro-lisboa.js          # Tempos, estado e elevadores de Lisboa
│   ├── metro-api.js             # Ponto de entrada das integrações
│   ├── text.js                  # Normalização de texto externo
│   └── waiting-resolver.js      # Normalização das previsões por estação
├── src/                          # Fonte editável do frontend
│   ├── pages/                    # Um HTML por separador
│   ├── partials/                 # Cabeçalho, navegação, alerta e scripts
│   ├── js/
│   │   ├── core/                # DOM, estado, redes, tema e router
│   │   ├── data/                # Lisboa, planeador e textos
│   │   ├── features/            # Partidas, mapa, viagem e estado
│   │   └── pages/               # Arranque e eventos das páginas
│   ├── css/
│   │   ├── foundation.css       # Tema e fundações globais
│   │   ├── components.css       # Componentes partilhados
│   │   ├── journey.css          # Planeador de viagens
│   │   ├── map.css              # Mapa e dashboard
│   │   ├── content.css          # Sobre e alertas
│   │   ├── responsive.css       # Adaptação responsiva
│   │   └── refinements.css      # Refinamentos visuais atuais
│   ├── assets/                   # SVGs
│   └── static/                   # PWA, sitemap e dados do Porto
├── public/                       # Resultado gerado; não editar
├── scripts/
│   ├── build.js                 # Gera public/ e versões de cache
│   └── check.js                 # Verificação de sintaxe e HTML
├── test/                        # Testes automáticos
├── server.js                    # Servidor local e fábrica para testes
├── package.json                 # Scripts e metadados do projeto
└── vercel.json                  # Configuração de deploy
```

## Nota

MetroLiveTime é um projeto independente. Não é uma aplicação oficial do Metropolitano de Lisboa, do Metro do Porto ou de qualquer operador de transporte.
