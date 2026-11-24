# psychology_reports_frontend

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Configuração local

Copie `.env.example` para `.env.local` e preencha `VITE_GOOGLE_API_KEY` e `VITE_GOOGLE_SEARCH_ENGINE_ID` para usar a busca de imagens. `.env.local` não é versionado nem enviado ao contexto de build do Docker. Para gerar a imagem com a busca de imagens habilitada:

```sh
set -a; . ./.env.local; set +a
./build_docker_image.sh
```

Variáveis `VITE_` são incorporadas ao JavaScript e visíveis no navegador: esta configuração evita chaves fixas no repositório, mas não protege a chave Google. Restrinja a chave aos domínios da aplicação e à API Custom Search no Google Cloud. Como a chave anterior já esteve no repositório, gere outra chave e atualize `.env.local`. Para mantê-la secreta de verdade, a requisição precisa ser feita por um servidor.

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```
