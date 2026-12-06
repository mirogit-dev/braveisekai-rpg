# Brave Isekai RPG — Beta 0.6.3

Evolução da base, seguindo **Brave Isekai RPG — Desenvolvimento v0.3**. Aplicação web/PWA em Vite + TypeScript, com interface responsiva e save local.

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
- `src/ui/` — telas e ícones.
- `public/art/` — artes `.webp` (registrar o ID em `src/data/art.ts`).
- Todo elemento novo que pede imagem ganha um espaço em `src/data/art-slots.ts` e uma ficha em `scripts/art-specs-*.txt`; depois rodar `bun scripts/art-log.ts` (gera o `LOG_images.txt`).
- `log_de_desenvolvimento_brave_isekai_rpg.md` — histórico e decisões; consultar antes e atualizar depois de cada tarefa.
- `src/data/` — cartas e traduções.

Ao publicar uma nova versão, atualize a versão do cache em `public/sw.js`.

Veja `CHANGELOG.md`, `GDD_GAPS.md` e `LOG_images.txt`.
