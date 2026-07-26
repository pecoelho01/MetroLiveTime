# MetroLiveTime

MetroLiveTime é uma aplicação Next.js para consultar os próximos metros, acompanhar o estado das linhas e planear viagens nas redes de Lisboa e do Porto.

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
│   ├── app/                        # Páginas, layouts, metadata e Route Handlers
│   │   ├── (metro)/[network]/      # Rotas comuns a Lisboa e Porto
│   │   ├── admin/status/           # Diagnóstico administrativo
│   │   └── api/                    # Backend HTTP
│   ├── components/                 # Componentes de layout partilhados
│   ├── features/                   # Partidas, estações, viagem, linhas, mapa e admin
│   ├── lib/                        # Utilitários universais
│   ├── networks/                   # Dados e configuração das duas redes
│   ├── server/                     # Integrações externas, autenticação e serviços
│   └── styles/                     # Estilos globais organizados por funcionalidade
├── supabase/                       # Migrações e monitor de interrupções
├── next.config.ts
├── tsconfig.json
└── vitest.config.ts
```

### Convenções de organização

- Os ficheiros `page.tsx` tratam apenas da rota, metadados e validação dos
  parâmetros recebidos pelo Next.js.
- Cada pasta em `features/` agrupa a interface, hooks, tipos e regras de uma
  funcionalidade concreta.
- Os componentes de ecrã coordenam o estado; componentes menores tratam apenas
  de apresentar uma secção da interface.
- Os hooks com prefixo `use` concentram efeitos, atualizações periódicas e
  persistência no browser.
- `server/` contém código que nunca deve ser importado diretamente por um
  componente cliente.
- `networks/` é a fonte única para diferenças entre Lisboa e Porto.
- Funções reutilizáveis e sem dependências de React ficam em `lib/`.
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
