# Brave Isekai RPG — Beta 0.3

Evolução da base, seguindo **Brave Isekai RPG — Desenvolvimento v0.2**. Aplicação web/PWA em Vite + TypeScript, com interface responsiva e save local.

## Executar localmente

```bash
npm install
npm run dev
```

## Validar e compilar

```bash
npm test
npm run build
npm run preview
```

## Publicar no Cloudflare Pages

- Repositório: raiz do projeto
- Branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: vazio (`/`)

## Estrutura

- `Brave Isekai RPG - Desenvolvimento.md` — GDD de referência (sempre a versão mais recente).
- `src/core/` — regras, cartas, combate, monstros, trabalho, Guilda e save.
- `src/ui/views.ts` — telas.
- `src/data/` — cartas e traduções.

Ao publicar uma nova versão, atualize a versão do cache em `public/sw.js`.

Veja `CHANGELOG.md`, `GDD_GAPS.md` e `LOG_images.txt`.
