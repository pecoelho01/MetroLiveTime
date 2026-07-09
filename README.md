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
- Favoritos, modo escuro, suporte bilingue e instalação como PWA.
- Informação de localização, acessibilidade e saídas úteis para algumas estações.

## Como funciona

O frontend está em `public/` e é servido por um pequeno servidor Node.js definido em `server.js`.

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

## Deploy na Vercel

O projeto está preparado para deploy na Vercel:

- o frontend está em `public/`;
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
├── api/              # Serverless functions usadas em produção
├── lib/              # Integrações e lógica de acesso às APIs
├── public/           # Frontend, estilos, PWA e assets
├── server.js         # Servidor local para desenvolvimento
├── package.json      # Scripts e metadados do projeto
└── vercel.json       # Configuração de deploy
```

## Nota

MetroLiveTime é um projeto independente. Não é uma aplicação oficial do Metropolitano de Lisboa, do Metro do Porto ou de qualquer operador de transporte.
