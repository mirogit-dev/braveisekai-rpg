# Changelog

## Beta 0.4 — Anime vibrante
- Novo visual em todas as telas, temas claro e escuro, ícones SVG próprios e fontes Fredoka/Nunito.
- Combate reproduzido turno a turno: arena, carta jogada, barras de HP/Mana, dano flutuante, velocidade e Pular.
- Deck com cartas ilustradas por tipo (Ataque, Defesa, Cura, Efeito) e filtros.
- Navegação inferior refeita no celular; layout verificado a partir de 320 px.
- Espaços de arte com ID; entregar `public/art/<ID>.webp` e registrar em `src/data/art.ts`.
- Regras de jogo e formato de save sem mudanças.

## Beta 0.3
### Correções
- Cartas de defesa e várias de cura eram tratadas como ataque; golpes múltiplos causavam dano errado. Novo leitor de efeitos (`src/core/effects.ts`) e motor de combate.
- Contratos da Guilda podiam ser resgatados sem limite e sem cumprir objetivo.
- Trabalho cobrava Mana fora da tabela do GDD e "Cancelar" perdia tudo.
- Textos das cartas exibiam `\` e `*`; notificações exibiam chaves internas; botão de tema não funcionava na criação.

### Conforme o GDD 0.2
- Monstros com deck, atributos e Mana; sorteio sem reposição; Fumaça de Fuga, poções e Golpe Exausto.
- Regiões, monstros e drops do GDD (substitui `world.json`).
- Trabalho: custo, itens e XP por cidade, mini-eventos de Sorte, parada por exaustão, exclusividade com caça e viagem.
- Guilda: contratos rastreados, limite 2/3, rotação de 6 h, exames de Rank, descontos e selos com efeito real.
- Notificações com tradução por chave, ações rápidas, prioridade e "Limpar lidas".
- Oficina com receitas, venda parcial, descarte, importação de backup, espaços de imagem com IDs, atualização automática do PWA.

### Save
- Formato v3. Saves 0.2 são convertidos automaticamente (cópia guardada em `brave-isekai-save-v2-backup`). Notificações antigas são descartadas.

## Beta 0.2
- Atualizado conforme GDD Desenvolvimento v0.2.
- Catálogo de cartas completo: 195 cartas, incluindo as 45 da classe Mágica e as novas exigências de nível 0.
- Corrigido o bloqueio de criação do deck no nível 0.
- Implementados sistemas jogáveis iniciais de carteira, notificações, combate, inventário, cidades/serviços, trabalho Idle e Guilda.
- Save local v2 com migração defensiva dos dados da Beta 0.1.
- Preparação PWA, tema claro/escuro e i18n.

## Validação desta entrega
- `tsc -b`: aprovado.
- `npm install`: excedeu o tempo limite deste ambiente; por isso `vite build` e `vitest` não puderam ser executados aqui. Execute os comandos localmente ou deixe o Cloudflare instalar as dependências no próximo deploy.
