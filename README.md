# Brave Isekai RPG — Beta 0.2

Reconstrução evolutiva da base Beta 0.1, atualizada segundo **Brave Isekai RPG — Desenvolvimento v0.2**. Aplicação web/PWA em Vite + TypeScript, com interface responsiva e save local.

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

## O que entrou na Beta 0.2

- Atualização do catálogo completo para 195 cartas: 15 Básicas + 45 por classe (Mágica, Física, Abençoada e Renegada).
- Cartas iniciais do GDD agora respeitam nível 0; deck permite de 1 a 20 cartas, máximo 5 cópias por carta.
- Personagem inicia com 50 Ouro, nível 0, 10 pontos de atributos e recursos de classe.
- Carteira, extrato limitado a 20 transações, Ouro e Selos da Guilda.
- Ficha, atributos, XP/level-up, efeitos ativos e notificações com chaves e parâmetros.
- Combate automático por cartas, até 50 turnos, falta de Mana gera Golpe Exausto, vitória/recompensas e renascimento em Verena.
- Inventário empilhável, venda e uso de itens fabricados.
- Cidades, viagens, taverna, hospedaria, mercado e oficina.
- Trabalho Idle com duração de 15 min a 6 h, cálculo de coleta ao resgatar, persistência de horário e bônus O Trabalhador.
- Registro na Guilda, contratos de protótipo, PMG, Selos e compra de efeitos temporários.
- Exportação de backup, tema claro/escuro, PWA e estrutura preparada para i18n.

## Importante: escopo honesto do protótipo

Esta é uma versão jogável de fundação, não a implementação final de todos os detalhes de balanceamento do GDD. O combate aplica uma interpretação genérica de efeitos descritos em texto e ainda precisa de um motor tipado por efeito; contratos de suprimentos/chefes, exames reais de rank, receitas completas, ciclo semanal de idade, linhagem, acidentes/eventos aleatórios de trabalho, rotação de mural e sincronização de conta/servidor ainda estão pendentes. O save permanece local ao navegador/dispositivo.

## Decisões provisórias documentadas

O GDD não fixa uma fórmula matemática completa de XP por nível nem valores de HP/Mana iniciais e por nível para todas as classes. A Beta usa uma curva provisória em `src/core/rules.ts` e recursos iniciais conservadores. Esses números devem ser balanceados antes de considerar a progressão final.

Consulte `GDD_0.2.md`, `GDD_GAPS.md`, `CHANGELOG.md` e `LOG_images.txt`.
