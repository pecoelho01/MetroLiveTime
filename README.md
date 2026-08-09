# MetroLiveTime

MetroLiveTime inclui uma aplicação web Next.js e uma aplicação mobile Expo para
consultar os próximos metros e acompanhar o estado das linhas nas redes de
Lisboa e do Porto.

## Funcionalidades

- Tempos em tempo real no Metro de Lisboa.
- Horários estimados no Metro do Porto.
- Pesquisa de estações, favoritos e estação mais próxima.
- Estado das linhas e histórico de interrupções.
- Planeador de viagens com pesquisa de locais e acessos recomendados.
- Mapa da rede com comboios em circulação.
- Informação de localização, acessibilidade e elevadores.
- Tema claro/escuro e instalação como PWA.
- Diagnóstico administrativo protegido por PIN.

## Tecnologias

- Next.js com App Router.
- React e TypeScript.
- React Native, Expo e Expo Router para Android e iOS.
- Route Handlers para todas as APIs.
- Vitest para testes unitários.
- Supabase para o histórico global de interrupções.
- Deploy preparado para Vercel.

## Requisitos

- Node.js 22.13 ou superior.
- Credenciais da API do Metropolitano de Lisboa para os tempos reais.

## Instalação

```bash
npm install
cp .env.example .env.local
```

Preenche apenas as variáveis necessárias em `.env.local`.

## Desenvolvimento

```bash
npm run dev
```

A aplicação fica disponível em `http://localhost:3000`.

### Aplicação mobile

Inicia primeiro o backend web:

```bash
npm run dev:web
```

Noutro terminal, inicia o Expo:

```bash
npm run dev:mobile
```

Para abrir diretamente num emulador Android:

```bash
npm run android
```

A app usa `https://metrolivetime.pt` por defeito. Em desenvolvimento, define
`EXPO_PUBLIC_API_URL` em `apps/mobile/.env` com um endereço do backend acessível
pelo dispositivo. Podes começar por copiar `apps/mobile/.env.example`. Em
dispositivos físicos não deve ser usado `localhost`; utiliza o endereço IP do
computador na rede local, por exemplo `http://192.168.1.10:3000`.

## Produção

```bash
npm run build
npm start
```

## Verificação

```bash
npm run check
npm test
```

`check` gera os tipos das rotas do Next.js, executa a validação TypeScript e
o ESLint. Os testes cobrem dados das redes, rotas de estação, sentidos dos
comboios, planeamento de viagens, sessões administrativas e normalização das
integrações.

## Variáveis de ambiente

### Metro de Lisboa

```bash
METRO_CONSUMER_KEY=
METRO_CONSUMER_SECRET=
```

Para testes também pode ser usado um token temporário:

```bash
METRO_API_TOKEN=
```

### Histórico de interrupções

```bash
SUPABASE_URL=
SUPABASE_SECRET_KEY=
```

### Administração

```bash
ADMIN_STATUS_PIN=
ADMIN_SESSION_SECRET=
```

O PIN tem quatro dígitos. O segredo de sessão deve ter pelo menos 32 caracteres.

### Metadados

```bash
NEXT_PUBLIC_SITE_URL=https://dominio.example
```

## Estrutura

```text
.
├── apps/
│   └── mobile/                     # Aplicação Expo para Android e iOS
│       ├── app/                    # Ecrãs e navegação com Expo Router
│       └── src/                    # API, componentes, contexto e tema
├── public/                         # PWA, imagens e assets estáticos
├── src/
│   ├── app/                        # App Router e código colocado junto das rotas
│   │   ├── (home)/                 # Escolha da rede
│   │   ├── (metro)/[network]/      # Rotas comuns a Lisboa e Porto
│   │   │   ├── home/               # Página de estações e partidas
│   │   │   │   ├── ui/             # Componentes e estilos
│   │   │   │   ├── hooks/          # Estado e efeitos React
│   │   │   │   └── lib/            # Pesquisa, localização, tipos e testes
│   │   │   ├── lib/                # Regras partilhadas pelas páginas da rede
│   │   │   ├── ui/                 # UI e providers partilhados pelo layout
│   │   │   ├── estacoes/[stationName]/ # Detalhe de uma estação
│   │   │   ├── viagem/             # Planeador e respetiva UI, hooks e regras
│   │   │   ├── linhas/             # Estado da rede
│   │   │   └── mapa/               # Mapa e comboios em circulação
│   │   ├── admin/status/           # Diagnóstico administrativo
│   │   ├── lib/                    # Utilitários e configuração global das redes
│   │   ├── styles/                 # Fundação visual global
│   │   ├── ui/                     # Componentes globais reutilizáveis
│   │   └── api/                    # Route Handlers
│   └── server/                     # Integrações externas, autenticação e serviços
├── supabase/                       # Migrações e monitor de interrupções
├── next.config.ts
├── tsconfig.json
└── vitest.config.ts
```

### Convenções de organização

- Cada segmento de rota é responsável pela sua interface, hooks, regras,
  testes e estilos.
- Os ficheiros `page.tsx` tratam apenas da rota, metadados, parâmetros e
  composição dos componentes da página.
- Pastas de apoio como `ui`, `hooks` e `lib` colocam a implementação junto da
  página. Sem um `page.tsx` ou `route.ts`, não expõem uma rota pública.
- Código usado por várias páginas sobe apenas até ao ancestral comum mais
  próximo; apenas código transversal a toda a aplicação fica em `app/ui` ou
  `app/lib`.
- Os componentes de ecrã coordenam o estado; componentes menores tratam apenas
  de apresentar uma secção da interface.
- Os hooks com prefixo `use` concentram efeitos, atualizações periódicas e
  persistência no browser.
- `server/` contém código que nunca deve ser importado diretamente por um
  componente cliente.
- `apps/mobile` consome apenas os endpoints públicos em `app/api/mobile`; não
  comunica diretamente com integrações externas nem contém segredos.
- `app/lib/metro` é a fonte única para diferenças entre Lisboa e Porto.
- Funções globais reutilizáveis e sem dependências de React ficam em
  `app/lib`.
- `globals.css` contém apenas a fundação e o layout partilhado. Os estilos de
  cada funcionalidade são importados pela respetiva rota ou componente para
  que o build envie apenas o CSS necessário.
- Funcionalidades pesadas que não são necessárias no primeiro ecrã, como o
  diagrama do mapa, os resultados do planeador e a acessibilidade das estações,
  são carregadas dinamicamente.
- O registo do service worker e o carregamento de analytics são iniciados
  quando o browser entra em período ocioso.

## Rotas

- `/` — escolha da rede.
- `/lisboa` e `/porto` — estações e próximos metros.
- `/{rede}/estacoes/{slug}` — detalhe de estação.
- `/{rede}/viagem` — planeador.
- `/{rede}/linhas` — estado das linhas.
- `/{rede}/mapa` — mapa da rede.
- `/{rede}/sobre` — informação do projeto.
- `/admin/status` — diagnóstico protegido.

### API mobile

- `/api/mobile/networks` — catálogo público de redes, linhas e estações.
- `/api/mobile/departures/{rede}/{estação}` — partidas normalizadas, com a
  origem `live` ou `estimated` identificada explicitamente.
- `/api/mobile/status/{rede}` — estado normalizado das linhas. No Porto indica
  que não existem dados de estado em tempo real, sem assumir que as linhas
  estão operacionais.

## Supabase

Os ficheiros em `supabase/` criam o histórico global e a Edge Function que monitoriza interrupções.

```bash
npx supabase login
npx supabase link --project-ref yqjizvzqpzkrxvlowpnq
npx supabase db push
npx supabase functions deploy monitor-interruptions
```

## Deploy

A Vercel reconhece automaticamente o projeto Next.js. Configura as variáveis de ambiente no projeto e publica através do repositório GitHub ou da Vercel CLI.

## Nota

MetroLiveTime é um projeto independente. Não é uma aplicação oficial do Metropolitano de Lisboa, do Metro do Porto ou de qualquer operador de transporte.
