# MetroLiveTime

MetroLiveTime inclui uma aplicação web Next.js e uma aplicação mobile Expo para
consultar os próximos metros e acompanhar o estado das linhas nas redes de
Lisboa e do Porto.

## Funcionalidades

- Tempos em tempo real no Metro de Lisboa.
- Horários estimados no Metro do Porto.
- Pesquisa de estações, favoritos e estação mais próxima.
- Estado das linhas e histórico de interrupções.
- Alertas móveis por linha quando um problema começa ou é resolvido.
- Alertas Web Push por linha no site/PWA, mesmo quando o site está fechado.
- Planeador de viagens com Google Places Autocomplete, fallback local de
  estações e acessos recomendados.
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
npm run setup
```

Este comando instala as dependências e cria os ficheiros `apps/web/.env.local` e
`apps/mobile/.env` a partir dos respetivos exemplos, caso ainda não existam. As
configurações existentes não são substituídas.

Preenche apenas as variáveis necessárias nos ficheiros criados.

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

A app usa `https://metro-live-time.vercel.app` por defeito. Em desenvolvimento, define
`EXPO_PUBLIC_API_URL` em `apps/mobile/.env` com um endereço do backend acessível
pelo dispositivo. Podes começar por copiar `apps/mobile/.env.example`. Em
dispositivos físicos não deve ser usado `localhost`; utiliza o endereço IP do
computador na rede local, por exemplo `http://192.168.1.10:3000`.

As notificações push devem ser validadas num development build ou build EAS,
num dispositivo físico ou num emulador Android com Google Play. As notificações
remotas Android não estão disponíveis no Expo Go. Associa a aplicação a um
projeto EAS e configura as credenciais APNs e FCM desse projeto. O identificador
do projeto é normalmente incluído automaticamente no build. Quando isso não
acontecer, define `EXPO_PUBLIC_EAS_PROJECT_ID` em `apps/mobile/.env`.

O Metro do Porto está temporariamente indisponível na aplicação web e mobile.
Mantém-se visível na escolha de rede com a indicação de manutenção, sem permitir
o acesso às respetivas páginas.

### Auditoria de worktrees

Para identificar worktrees T3 antigas que podem estar a ocupar espaço:

```bash
npm run worktrees:audit
```

O comando apenas gera um relatório. Uma worktree só é considerada candidata
quando está limpa, o respetivo commit já pertence a `main` e o último commit tem
pelo menos 30 dias. A worktree atual, worktrees bloqueadas, branches não
integradas e diretórios com alterações locais são preservados.

Para instalar no macOS uma auditoria semanal ao domingo às 10:00:

```bash
npm run worktrees:audit:install
```

O agendamento nunca ativa a remoção. Os relatórios ficam em
`~/Library/Logs/MetroLiveTime/worktree-audit.log`. Depois de rever uma simulação,
a remoção das candidatas pode ser iniciada explicitamente com:

```bash
npm run worktrees:audit -- --apply
```

Este comando não usa `--force` nem elimina as branches associadas.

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

### Notificações Web Push

Gera uma única vez um par VAPID e mantém-no estável enquanto existirem
subscrições ativas:

```bash
npx web-push generate-vapid-keys --json
```

Configura a chave pública no build do site e os três valores nos segredos da
Edge Function `monitor-interruptions`:

```bash
NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY=
WEB_PUSH_VAPID_PUBLIC_KEY=
WEB_PUSH_VAPID_PRIVATE_KEY=
WEB_PUSH_VAPID_SUBJECT=mailto:contacto@example.com
```

`NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY` e `WEB_PUSH_VAPID_PUBLIC_KEY` devem ter
o mesmo valor. A chave privada e o contacto VAPID nunca podem usar o prefixo
`NEXT_PUBLIC_`. Depois de alterar a chave pública, as subscrições existentes
têm de ser criadas novamente.

Web Push requer HTTPS, exceto em `localhost`, e um browser moderno com Push API,
Notifications API e service workers. No iPhone e iPad, o site tem de ser
adicionado ao ecrã principal e as notificações ativadas a partir da PWA
instalada; uma aba normal do browser não é suficiente. Os alertas de circulação
estão disponíveis apenas para Lisboa enquanto o Porto não fornecer estado em
tempo real. Por segurança, o backend aceita apenas endpoints dos serviços Push
da Google/FCM, Mozilla, Apple e Microsoft/WNS; outros serviços exigem uma
alteração explícita da allowlist e dos respetivos testes.

Para validar manualmente:

1. Abre `/lisboa/definicoes` através de HTTPS sem uma permissão anterior.
2. Confirma que a página não pede permissão ao carregar e ativa o controlo de
   notificações por ação explícita.
3. Seleciona uma linha e confirma que o sino correspondente em
   `/lisboa/linhas` fica ativo.
4. Num ambiente de teste, regista transições `problem_started` e
   `problem_resolved` e confirma a receção com o site fechado.
5. Clica na notificação e confirma que uma janela existente é focada ou que é
   aberta `/lisboa/linhas`.
6. Remove a subscrição nas Definições e confirma que o browser deixa de receber
   eventos.

### Pesquisa de destinos

```bash
GOOGLE_MAPS_API_KEY=
# Apenas em self-hosting atrás de um proxy confiável:
RATE_LIMIT_TRUSTED_IP_HEADER=x-real-ip
```

Ativa a **Places API (New)** no projeto Google Cloud e associa uma conta de
faturação. A chave é utilizada exclusivamente nos Route Handlers do servidor e
nunca deve ter o prefixo `NEXT_PUBLIC_`.

Na Vercel, os limites por cliente usam automaticamente o header protegido
`x-vercel-forwarded-for`. Em self-hosting, configura
`RATE_LIMIT_TRUSTED_IP_HEADER` apenas quando a aplicação estiver atrás de um
proxy confiável que substitua esse header e impeça acesso direto ao servidor.
Sem essa garantia, não definas a variável: os pedidos usam o identificador
conservador `unknown` e partilham o mesmo limite.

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
├── apps/
│   ├── mobile/                     # Aplicação Expo para Android e iOS
│   │   ├── app/                    # Ecrãs e navegação com Expo Router
│   │   └── src/                    # API, componentes, contexto e tema
│   └── web/                        # Aplicação Next.js e backend
│       ├── public/                 # PWA, imagens e assets estáticos
│       ├── src/
│       │   ├── app/                # App Router e código junto das rotas
│       │   │   ├── (homepage)/     # Escolha da rede
│       │   │   ├── (metro)/[network]/ # Rotas comuns a Lisboa e Porto
│       │   │   ├── admin/status/   # Diagnóstico administrativo
│       │   │   ├── lib/            # Configuração global das redes
│       │   │   ├── styles/         # Fundação visual global
│       │   │   ├── ui/             # Componentes globais
│       │   │   └── api/            # Route Handlers, incluindo a API mobile
│       │   └── server/             # Integrações, autenticação e serviços
│       ├── next.config.ts
│       ├── tsconfig.json
│       └── vitest.config.ts
├── supabase/                       # Migrações e monitor de interrupções
├── package.json                    # Coordenação dos workspaces
└── package-lock.json               # Dependências de todo o monorepo
```

### Convenções de organização

- Cada segmento de rota é responsável pela sua interface, hooks, regras,
  testes e estilos.
- Os ficheiros `page.tsx` tratam apenas da rota, metadados, parâmetros e
  composição dos componentes da página.
- Pastas de apoio como `ui`, `hooks` e `lib` colocam a implementação junto da
  página. Sem um `page.tsx` ou `route.ts`, não expõem uma rota pública.
- Código usado por várias páginas sobe apenas até ao ancestral comum mais
  próximo; apenas código transversal a toda a aplicação web fica em
  `apps/web/src/app/ui` ou `apps/web/src/app/lib`.
- Os componentes de ecrã coordenam o estado; componentes menores tratam apenas
  de apresentar uma secção da interface.
- Os hooks com prefixo `use` concentram efeitos, atualizações periódicas e
  persistência no browser.
- `apps/web/src/server/` contém código que nunca deve ser importado diretamente por um
  componente cliente.
- `apps/mobile` consome apenas os endpoints públicos em
  `apps/web/src/app/api/mobile`; não
  comunica diretamente com integrações externas nem contém segredos.
- `apps/web/src/app/lib/metro` é a fonte única para diferenças entre Lisboa e
  Porto.
- Funções globais reutilizáveis e sem dependências de React ficam em
  `apps/web/src/app/lib`.
- `apps/web/src/app/globals.css` contém apenas a fundação e o layout
  partilhado. Os estilos de cada funcionalidade são importados pela respetiva
  rota ou componente para que o build envie apenas o CSS necessário.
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
- `/{rede}/definicoes` — preferências locais e alertas Web Push por linha.
- `/admin/status` — diagnóstico protegido.

### API mobile

- `/api/mobile/networks` — catálogo público de redes, linhas e estações.
- `/api/mobile/departures/{rede}/{estação}` — partidas normalizadas, com a
  origem `live` ou `estimated` identificada explicitamente.
- `/api/mobile/status/{rede}` — estado normalizado das linhas. No Porto indica
  que não existem dados de estado em tempo real, sem assumir que as linhas
  estão operacionais.
- `POST /api/mobile/notifications` — sincroniza o token do dispositivo e as
  linhas selecionadas, com validação e rate limit no servidor.
- `POST /api/web/notifications` — regista ou sincroniza uma subscrição Web Push.
- `DELETE /api/web/notifications` — remove a subscrição anónima deste browser.

## Supabase

Os ficheiros em `supabase/` criam o histórico global, as subscrições anónimas de
dispositivos, a fila de alertas e a Edge Function que monitoriza interrupções e
envia notificações através da Expo e do protocolo Web Push em canais
independentes. Os IDs devolvidos pela Expo ficam pendentes
até a função confirmar os push receipts junto do FCM/APNs; tokens reportados
como `DeviceNotRegistered` são desativados. Subscrições Web Push que devolvam
HTTP 404 ou 410 são também desativadas; falhas temporárias são repetidas com
leases e um limite de tentativas. A função reutiliza `SUPABASE_URL`,
a chave de servidor e `CRON_SECRET`. Se o projeto Expo exigir autenticação no
serviço Push, configura também `EXPO_ACCESS_TOKEN` como segredo da Edge Function.
O canal Web requer ainda os três segredos VAPID documentados acima.

```bash
npx supabase login
npx supabase link --project-ref yqjizvzqpzkrxvlowpnq
npx supabase db push
npx supabase functions deploy monitor-interruptions
```

## Deploy

O ficheiro `vercel.json` permite que a Vercel faça o build a partir da raiz do
repositório e recolha o resultado em `apps/web/.next`. Em alternativa, podes
configurar `apps/web` como Root Directory do projeto e manter `.next` como Output
Directory. Configura as variáveis de ambiente no projeto e publica através do
repositório GitHub ou da Vercel CLI.

## Nota

MetroLiveTime é um projeto independente. Não é uma aplicação oficial do Metropolitano de Lisboa, do Metro do Porto ou de qualquer operador de transporte.

A utilização da pesquisa de destinos está também sujeita aos Termos do Google
Maps Platform. O tratamento de tokens de notificações e de dados de pesquisa
está descrito na política de privacidade publicada em `/privacidade`.
