# MetroLiveTime

Site minimalista para consultar os próximos metros por estação e planear viagens nas redes de Lisboa e do Porto.

No separador **Viagem**, a pessoa indica a estação onde começa e o local para onde quer ir. Para destinos próximos do metro, a aplicação calcula o percurso, mostra os próximos metros em tempo real e recomenda a saída mais próxima. Para destinos associados a corredores conhecidos da Área Metropolitana de Lisboa, calcula o metro até um interface ferroviário, rodoviário ou fluvial. Quando não existe uma recomendação intermédia segura, encaminha para o percurso completo no Google Maps sem inventar um interface.

## API usada

- Tempos reais: `https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1/tempoEspera/Estacao/{codigo}`
- Estado das linhas: `https://app.metrolisboa.pt/status/getLinhas.php`

A API oficial de tempos de espera exige credenciais OAuth no portal do Metropolitano de Lisboa. Por isso, o site usa um pequeno proxy local em `server.js`: o browser nunca recebe a consumer key/secret, e o servidor gera/renova o access token automaticamente.

## Correr

```bash
npm start
```

Com credenciais permanentes da aplicação:

```bash
METRO_CONSUMER_KEY=consumer_key_aqui METRO_CONSUMER_SECRET=consumer_secret_aqui npm start
```

Também é possível testar com um token temporário:

```bash
METRO_API_TOKEN=token_aqui npm start
```

Depois abre `http://localhost:4173`.

## Deploy na Vercel

O projeto está preparado para Vercel:

- o frontend está em `public/`;
- as rotas `/api/...` existem como serverless functions em `api/`;
- as credenciais ficam em environment variables, não no browser.

Na Vercel, define estas variáveis em **Project Settings > Environment Variables**:

```bash
METRO_CONSUMER_KEY=consumer_key_aqui
METRO_CONSUMER_SECRET=consumer_secret_aqui
```

Depois faz deploy normalmente pelo GitHub ou pela Vercel CLI.
