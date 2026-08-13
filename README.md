# MetroLiveTime

MetroLiveTime é uma aplicação Next.js para consultar os próximos metros, acompanhar o estado das linhas e planear viagens nas redes de Lisboa e do Porto.

## Funcionalidades

- Tempos em tempo real no Metro de Lisboa.
- Horários estimados no Metro do Porto.
- Pesquisa de estações, favoritos e estação mais próxima.
- Estado das linhas e histórico de interrupções.
- Planeador de viagens com Google Places Autocomplete, fallback local de
  estações e acessos recomendados.
- Mapa da rede com comboios em circulação.
- Informação de localização, acessibilidade e elevadores.
- Tema claro/escuro e instalação como PWA.
- Diagnóstico administrativo protegido por PIN.

## Tecnologias

- Next.js com App Router.
- React e TypeScript.
- Route Handlers para todas as APIs.
- Vitest para testes unitários.
- Supabase para o histórico global de interrupções.
- Deploy preparado para Vercel.

## Requisitos

- Node.js 20.9 ou superior.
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

### Pesquisa de destinos

```bash
GOOGLE_MAPS_API_KEY=
```

Ativa a **Places API (New)** no projeto Google Cloud e associa uma conta de
faturação. A chave é utilizada exclusivamente nos Route Handlers do servidor e
nunca deve ter o prefixo `NEXT_PUBLIC_`.

Antes de publicar:

- restringe a chave à `Places API (New)`;
- aplica uma restrição de IP quando a infraestrutura possuir endereços de saída
  estáveis;
- define quotas e alertas de orçamento no Google Cloud;
- mantém os limites por minuto dos endpoints da aplicação;
- consulta os termos específicos do Google Maps Platform aplicáveis ao Espaço
  Económico Europeu.

O autocomplete começa aos três caracteres, espera 450 ms entre alterações e
usa um token UUID por sessão. A confirmação pede apenas `id`, morada,
coordenadas e tipos, evitando campos de níveis de preço superiores. O conteúdo
Google Places não é guardado em cache. Sem esta variável, a pesquisa de
estações continua disponível localmente e a interface explica que a pesquisa
de outros locais não está configurada.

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

A utilização da pesquisa de destinos está também sujeita aos Termos do Google
Maps Platform e à política de privacidade publicada em `/privacidade`.
