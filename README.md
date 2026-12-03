# Brave Isekai RPG

Idle RPG de fantasia Isekai em formato PWA (offline-first). O jogo roda inteiro no navegador e salva no próprio aparelho (IndexedDB). Idiomas: pt-BR e en-US.

Versão publicada: https://braveisekai-idlerpg.pages.dev/

## Estrutura

Este repositório contém o jogo já compilado, pronto para publicar:

- `index.html`, `manifest.webmanifest`, `sw.js` — página, manifesto do PWA e service worker
- `assets/` — JavaScript e CSS do jogo
- `icons/` — ícones do PWA

## Publicação (Cloudflare Pages)

- Build command: vazio
- Build output directory: `/`
- Branch de produção: `main`

Cada commit no `main` publica uma nova versão.

## Atualização automática

O service worker assume a versão nova sozinho e a página recarrega ao entrar no jogo (nunca no meio de uma luta). **A cada publicação, troque o nome do cache em `sw.js`** (`const CACHE = ...`) e, se mudar `assets/*`, renomeie o arquivo e atualize `index.html` e a lista `PRECACHE`. Sem isso o navegador não detecta a versão nova.
