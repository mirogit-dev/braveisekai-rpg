# Changelog

## Beta 0.7 (em desenvolvimento) — Pacotes de avatar + troca por nível (PREPARADO, branch `art/avatar-pacotes-nivel`, sem merge)
- 22 novas opções de avatar (M04–M10, F04–F10, N04–N10, L01 lendário celestial), todas WebP 768x1024 no estilo isekai jovem adotado — trios Ruivos, Loiros dourados, Prateados, Orientais, Deserto, Noturnos e Abençoados. Com as 9 existentes, o jogo passa a ter 31 avatares (`avatar_01`–`avatar_31`); os 22 IDs entram em `ART_READY` (`src/data/art.ts`) e em `art-slots.ts` (grupo 1), com especificações em `scripts/art-specs-world.txt` e `LOG_images.txt` regenerado (368 fichas, 40 entregues). As imagens vão em zip separado para subir em `public/art/` na branch.
- Troca de avatar por nível na ficha do herói (`src/core/avatars.ts` + `src/ui/views.ts` + `src/main.ts`): REUTILIZADA a implementação já verificada de 9 avatares da branch `feature/troca-avatar-niveis` (incorporada aqui e superada por esta branch) e estendida aos 31 — mesmos helpers (`AVATARS`, `CREATION_AVATARS`, `avatarOf`, `isKnownAvatar`, `requiredLevel`, `isAvatarUnlocked`, `unlockedAvatars`); o módulo duplicado criado antes foi removido. Seção "Trocar avatar" com os 31 avatares agrupados por faixa; bloqueados em cinza com o nível exigido ("Nv. {level}") e clicáveis (o clique mostra o aviso); clicar num desbloqueado troca o avatar, salva na hora e reflete na ficha e na arena. Save normaliza avatar desconhecido para `avatar_01`. Tabela corrigida pelo Pablo (nível máximo 100, teto em `addXp`, `src/core/rules.ts`): faixas uniformes de 10 níveis — Nv. 0: 01–03; 10: +04–06; 20: +07–09; 30: +10–12; 40: +13–15; 50: +16–18; 60: +19–21; 70: +22–24; 80: +25–27; 90: +28–30; 100: +31 (L01). Intenção de design: tiers mais altos são mais belos e mais bem equipados, culminando no trio abençoado (90–99) e no lendário celestial L01 no nível máximo. Criação de personagem inalterada (só `avatar_01`–`03`); sem migração de save (avatar já é string no save).
- Correção em `art-slots.ts`: M02/F02/N02/M03/F03/N03 diziam "Criação" por engano — são opções de troca, não de criação.
- i18n: esquema da branch de troca — 35 chaves `ui.avatar.*` nos 3 arquivos (545 → 578, +28): rótulos por avatar `avatar_01`–`avatar_31`, `title`, `current`, `locked` ("Nv. {level}"), `hint` (desbloqueios 10, 20, 30, 40, 50, 60, 70, 80, 90 e 100) e toast `ui.toast.avatar_changed`, traduzidas direto em EN e ES; removidas as 3 chaves do esquema anterior (`changed`, `swap_title`, `tier`). Teste de paridade continua passando.
- Testes: 10 novos em `src/core/avatars.test.ts` (fronteiras 9/10, 19/20, 29/30, 39/40, 49/50, 59/60, 69/70, 79/80, 89/90, 99/100; conjuntos em 0, 10, 20, 30, 40, 50, 60, 70, 80, 90 e 100; render da troca e da criação); `npm test` 123 passando; `npm run build` OK.
- **Status: PREPARADO, não mergeado** — usar DEPOIS que a multi-língua (Fase 4) e os temas terminarem. GDD vai para 0.6.0 — **colisão:** a Fase 4, lote 2 (branch ainda não mergeada) e a branch `feature/troca-avatar-niveis` também usam 0.6.0; reconciliar no merge (renumerar).
## Beta 0.7 (em desenvolvimento) — Fase 4, lote 1: IDs estáveis + save v4 da multi-língua
- 183 chaves `data.*` novas nos 3 arquivos de tradução (`pt-BR.json`, `en.json`, `es.json`: 362 → 545 chaves por arquivo), todas com valores em português por enquanto — a tradução dos valores vem nos lotes 3 a 6 da Fase 4. Cobertura: monstros (34), itens (55), regiões (9), cidades (desc/taverna/hospedaria), contratos, profissões (5), eventos de trabalho (2 ruins + 1 bom por profissão), receitas, pergaminhos, benefícios de promoção, títulos de rank, classes, bênçãos da Deusa e categorias de item/contrato.
- IDs estáveis: o ID é o `slug()` do nome canônico em PT (`slime_azul`, `gel_de_slime`, `flores`); os IDs que já existiam foram mantidos (contrato, região, pergaminho, classe, bênção, cidade). Novo helper fino `src/core/data-names.ts` (`monsterName(id)`, `itemName(id)` etc., delegando para `t()`) e resolvedor central `resolveParams()`, que traduz os parâmetros de notificação/transação só na renderização. Teste de unicidade de slug para os dados futuros (`src/core/data-names.test.ts`).
- Core passa a trabalhar com IDs, não nomes: `findMonsterById`, `countItem(id)`, `craft(c, recipeId)`, `startWork(c, professionId)` (`src/core/monsters.ts`, `rules.ts`, `guild.ts`, `work.ts`, `combat.ts`, `lineage.ts`, `events.ts`); os `data-*` do HTML carregam IDs (`src/ui/views.ts`, `src/ui/ifa.ts`, `src/main.ts`); arte e classe CSS derivam do ID (`.item.drops`, antes `.item.drops_de_monstros`, em `src/style.css`).
- Save sobe para a versão 4 (`src/core/save.ts`, `src/core/types.ts`): `ItemStack` agora é `{ id, category, quantity, value }` (sem `name`); `Profession`/`NoticeCategory`/categoria de item são IDs neutros (`flores`, `work`, `coletaveis`); `ActiveEffect`/`Buff.name` virou `effectId`; o stat `'Sorte'` virou `'luck'` interno; o título de herdeiro não é mais guardado — é gerado na exibição a partir de `{ heirSex, heirAncestor }` (`data.heir_title.*`); a sentinela de Rank `"Sem registro"` foi mantida.
- **Decisão do Pablo (07/12/2026): quebrar o save é aceitável** — o jogo é um beta em que só ele joga para testar, então o benefício da tradução compensa. Save de versão anterior é incompatível e o jogo começa do zero; `loadSave()` guarda um backup do save bruto antes de descartá-lo e `migrate()` lança `core.error.bad_save`. Não há migração v3→v4 com preservação, nem itens `legacy_*`, nem mapeamento PT→ID em saves antigos. Corrigido o bug latente de `save.ts`: o backup era feito quando `version !== 3` — com a v4 todo load sobrescreveria o backup; agora a condição é `!== CURRENT_VERSION`.
- Nenhuma chave existente foi renomeada e nenhum valor existente dos 3 JSONs mudou; cartas e o parser de efeitos (`src/core/effects.ts`) não foram tocados; sem alteração de arte (`LOG_images.txt` não alterado).
- Testes: `npm test` 113 passando (92 anteriores + 21 líquidos: 13 novos em `src/core/data-names.test.ts` e 12 novos em `src/core/save.test.ts`, reescrito para o save v4); `npm run build` OK. Verificação por render: texto visível idêntico ao da `main` 77353ca7 em pt-BR, EN e ES (8 telas + modais de Carteira/Notificações + resumo e log de combate); só mudam os `data-*` (agora com IDs) e a classe CSS `.item.drops`.
## Beta 0.7 (em desenvolvimento) — Fase 3: Español da multi-língua
- `src/data/i18n/es.json` traduzido para Español: as 362 chaves (22 originais + 317 da Fase 1 + 23 do follow-up da Fase 2), todas com valores em português até agora, passam a ter valores em espanhol. "Ouro" → Oro (decisão do Pablo, 07/12/2026); "Guilda" → Gremio em todas as chaves; `ui.create.sex` = "Género" (Masculino/Femenino/Otro — o valor guardado no save segue o canônico em PT); `ui.avatar.avatar_02` = "Aventurera"; `ui.guild.scrolls` = "Mostrador de Sellos"; título do herdeiro "Hijo/Hija de {name}" (atributo guardado em PT, como nome). Siglas HP/Mana/XP/ATK/PMG/Selos mantidas; nomes próprios de lugar (Verena, Kaelis, Zarik) e de jogador/personagem não traduzidos.
- Plural `.one`/`.other` com concordância em espanhol ("1 punto libre" / "2 puntos libres", "Victoria en 1 turno" / "Victoria en 4 turnos", "Límite de 1 contrato activo"). Todos os placeholders permanecem idênticos aos do pt-BR; o teste de paridade continua passando. 56 valores são legitimamente idênticos ao PT (cognatos: "Ataque", "Deck", "Ajustes", "Mercado", "Registro", "Nv. {level}" etc.). `pt-BR.json` e `en.json` não foram mexidos.
- Testes: 4 testes novos de regressão da tradução em ES (`src/core/i18n.test.ts`) e playthrough em ES por render (`src/core/es-playthrough.test.ts`, 7 testes: telas, criação, carteira, notificações, ajustes, caça, trabalho, Guilda, extrato e backup); `npm test` 92 passando; `npm run build` OK. O aviso de Mana do IFA em ES (194 caracteres) é mais longo que o PT (179) — confirmar o layout no playthrough no navegador antes do merge. Sem alteração de arte (`LOG_images.txt` não alterado).
## Beta 0.7 (em desenvolvimento) — Fase 2: English da multi-língua
- `src/data/i18n/en.json` traduzido para English: as 339 chaves (22 originais + 317 da Fase 1), todas com valores em português até agora, passam a ter valores em inglês. "Ouro" → Gold (decisão do Pablo, 07/12/2026); siglas HP/Mana/XP/ATK/PMG/Selos mantidas; nomes próprios de lugar (Verena, Kaelis, Zarik) e de jogador/personagem não traduzidos.
- Todos os placeholders permanecem idênticos aos do pt-BR (`{turn}`, `{name}`, `{card}`, `{damage}` etc.); o teste de paridade continua passando. `pt-BR.json` e `es.json` não foram mexidos (espanhol é a Fase 3).
- Testes: o teste da Fase 0 que esperava valor em PT no idioma EN foi corrigido; 2 testes novos de regressão da tradução (`src/core/i18n.test.ts`) e playthrough em EN por render (`src/core/en-playthrough.test.ts`, 5 testes: telas, criação, carteira, notificações, ajustes, caça, trabalho, Guilda, extrato e backup); `npm test` 74 passando; `npm run build` OK.
- Encontrado no playthrough em EN: textos que a Fase 1 não extraiu para chaves e continuam em PT em EN — título fixo "Atributos", opções de sexo, chips "{gold} Ouro" dos contratos e rótulos "Selos" soltos; conteúdo de dados fica para a Fase 4 e cartas para a Fase 5. Sem alteração de arte (`LOG_images.txt` não alterado). Corrigido no follow-up da Fase 2 (abaixo).
## Beta 0.7 (em desenvolvimento) — Fase 2 (follow-up): lacunas em PT da multi-língua
- 23 chaves novas nos 3 arquivos de tradução (`pt-BR.json`, `en.json`, `es.json`: 339 → 362): `ui.attr.title` (título fixo "Atributos"); `ui.create.sex.male/female/other` (opções de sexo — o valor guardado no save segue o canônico em PT e só a exibição traduz, inclusive na tela do Herói); chips de contrato, inventário e oficina passam a usar `ui.currency.gold`; rótulos "Selos" passam a usar `ui.currency.seals` ("Selos" mantido em EN por decisão do Pablo, como PMG); filtro de notificações por id neutro (`all`/`work`/`guild`/`character`/`system`, em `src/ui/views.ts` e `src/main.ts` — os rótulos já usavam `ui.notices.cat_*` e os valores `NoticeCategory` em PT não aparecem mais no HTML); literais achados na varredura nova (`ui.hunt.level_range`, `ui.hero.age_years`, `ui.hero.lived_years`, `ui.hero.effect_until`, `ui.life.days`, `ui.ifa.cycle_count`, `ui.card.cost_mana` e `ui.create.heir_gold/heir_title/heir_rank/heir_discount` nos benefícios do herdeiro, em `src/core/lineage.ts`).
- Plural `.one`/`.other` (o `t()` já suportava as formas): `ui.attr.free_points`, `core.combat.victory_summary`, `level.up` e `core.error.contract_limit` — `count` passado nos call sites (`src/core/combat.ts`, `rules.ts`, `guild.ts`). "1 free points" e "Victory in 1 turns" corrigidos; o caso-limite restante é o `{cards}` dentro de `level.up` (a forma é escolhida pelo `{levels}`).
- `pt-BR.json` continua idêntico (o diff só adiciona chaves; nenhuma chave existente foi renomeada e nenhum valor existente mudou); `es.json` recebeu as 23 chaves com valores em PT como placeholder para a Fase 3. Nenhuma chave existente renomeada; cartas, `src/core/effects.ts`, nomes de jogador/personagem, backup e `src/data/art-slots.ts` não mexidos; sem alteração de arte (`LOG_images.txt` não alterado).
- Testes: playthrough em EN por render atualizado (`src/core/en-playthrough.test.ts`, 7 testes: telas, criação, carteira, notificações, ajustes, caça, trabalho, Guilda, plural e chips) e 5 testes novos de plural/tradução (`src/core/i18n.test.ts`); `npm test` 81 passando (74 anteriores + 7 novos); `npm run build` OK. Verificação por render em EN: nenhuma das áreas corrigidas vaza mais PT ("Attributes", "Male/Female/Other", chips "Gold", abas "Work"/"Guild & Hunting", "Lv. 1–10", "Other · 18 years old"); em pt-BR os textos seguem idênticos ("Atributos", "Masculino · 18 anos", "10 pontos livres").
## Beta 0.7 (em desenvolvimento) — Fase 1: UI + core + dinâmicos da multi-língua
- 317 chaves novas nos 3 arquivos de tradução (`pt-BR.json`, `en.json`, `es.json`: 22 → 339 chaves): 242 de UI, 64 de core e 11 da Carteira. Valores em EN/ES ainda em português; a tradução vem nas Fases 2 (EN) e 3 (ES).
- UI: telas, navegação, botões, filtros, estatísticas, modais (Carteira, Notificações, Ajustes), arena, toasts e `confirm()` passam a usar `t()` (`src/ui/views.ts`, `src/ui/ifa.ts`, `src/main.ts`); a `meta description` da página também passa a ser traduzida.
- Core: erros, bloqueios de caça/trabalho/viagem, log e resumos de combate (`src/core/combat.ts`, `rules.ts`, `guild.ts`, `work.ts`, `monsters.ts`, `save.ts`, `lineage.ts`); cada linha de log virou uma chave com placeholders nomeados (`{turn}`, `{name}`, `{card}`, `{damage}`).
- Fase 1b — Carteira: `addGold()` agora aceita `{ key, params }` em vez de rótulo livre; a transação guarda chave + parâmetros e o extrato re-traduz na exibição. Transações antigas são migradas no `save.ts` (11 rótulos PT conhecidos mapeados; o que não mapear fica como texto legado).
- Nenhum texto visível em pt-BR foi alterado (render das telas principais comparado byte a byte com a `main` f7ce090 — idêntico); cartas e o parser de efeitos (`src/core/effects.ts`) não foram tocados; sem alteração de arte (`LOG_images.txt` não alterado).
- Testes: 4 testes novos da migração do extrato (`src/core/save.test.ts`); `npm test` 67 passando; `npm run build` OK.

## Beta 0.7 (em desenvolvimento) — Fase 0: fundação da multi-língua
- `src/data/i18n/en.json` e `src/data/i18n/es.json` criados com as mesmas 22 chaves do `pt-BR.json` (valores ainda em português; a tradução vem nas Fases 2 e 3).
- Novo carregador em `src/core/i18n.ts`: idioma ativo com fallback ativo → pt-BR → chave, suporte a plural (`one`/`other`) e aviso quando uma chave não tem tradução em nenhum idioma.
- Idioma guardado no save (versão 3, sem quebrar saves antigos: sem o campo, assume pt-BR) e detecção inicial por `navigator.language` só quando não há escolha salva.
- Seletor de idioma habilitado em Ajustes (Português (Brasil), English, Español); trocar o idioma re-renderiza e re-traduz as notificações antigas.
- Números, datas e horas passam a usar o idioma ativo (`locale()`); `shortGold` revisado por idioma (pt-BR 12,4k · en 12.4k).
- Teste de paridade: `npm test` falha se `en.json`/`es.json` tiverem chave a mais, a menos ou placeholder diferente do `pt-BR.json`.
- Nenhum texto visível em pt-BR foi alterado; cartas e o parser de efeitos (`src/core/effects.ts`) não foram tocados.

## Beta 0.7 (em desenvolvimento) — 6 novas opções de avatar
- 6 novos avatares em `public/art/` (768x1024, WebP, qualidade 80%), registrados em `src/data/art.ts` (`ART_READY`) e `src/data/art-slots.ts` (grupo 1): M02/F02/N02 são remakes jovens dos avatares originais no estilo isekai jovem adotado (adulto jovem, luminoso, inspirado em Mushoku Tensei); M03/F03/N03 são avatares de personagens negros no mesmo estilo e tema (M03: cabelo preto crespo curto, capa verde; F03: cabelo preto cacheado em rabo de cavalo com fita vermelha; N03: cabelo lilás-prateado cacheado com tranças, manto roxo com acessórios rúnicos). A M02 é o remake jovem do aventureiro, refeito do zero na interpretação da Lume: cabelo castanho escuro mais longo e despenteado pelo vento, olhos âmbar, sorriso leve e confiante, capa verde-floresta sobre túnica creme, gargantilha de couro com pequena pedra verde, rosto liso sem barba (rosto com 35,7% da altura da imagem, na faixa de 32%–39% do conjunto).
- Os avatares originais M01/F01/N01 não foram alterados e seguem sendo as opções da criação de personagem; as 6 novas opções não aparecem na criação — elas existem para a futura função de troca de avatar. Para incluir as 6 novas opções na função de troca, o Claude deve ler estes documentos (GDD, CHANGELOG, GDD_GAPS.md, LOG_images.txt e o log de desenvolvimento): os arquivos estão em `public/art/` e os IDs em `ART_READY` e `art-slots.ts`.
- As runas dos mantos N01/N02/N03 parecem letras, mas são os acessórios rúnicos decorativos exigidos pela ficha, não texto.
- `LOG_images.txt` regerado com `bun scripts/art-log.ts`: 346 espaços, 18 entregues, 328 pendentes.

## Beta 0.6.6 — Correção: mini eventos na hora
- HP e Mana agora são descontados assim que cada ciclo de trabalho termina (antes só no fim do trabalho).
- Cada mini evento gera uma notificação com os detalhes e o aviso rápido, em qualquer tela.
- O relatório final usa a mesma conta; saves de trabalhos em andamento são adotados sem perda.

## Beta 0.6.5 — IFA com detalhes
- Balão mostra tempo restante e barra de progresso; sinal vermelho "Mana acabando" quando a Mana não dura até o fim.
- Tocar no balão abre um painel com tempo decorrido/restante, ciclo, itens, XP, Mana, HP e a lista de mini eventos; botão "Abrir Trabalho".
- Aviso rápido a cada mini evento enquanto o jogador está em outra tela.
- Os números vêm do mesmo cálculo do relatório final; só os textos são atualizados a cada segundo.
- O aviso de Mana usa só a Mana atual e o custo fixo por ciclo, sem simular eventos futuros (evita cancelar e recomeçar para escolher eventos).

## Beta 0.6.4 — Indicador Flutuante de Atividade
- Balão fixo sobre todas as telas enquanto há trabalho em andamento; some, sem reservar espaço, quando termina ou é encerrado.
- Ícone e texto por profissão ("Minerando...", "Coletando Ervas..." etc.), animações leves de entrada, saída e do ícone.
- Tocar no balão abre a tela de Trabalho; ele não inicia nem encerra nada.
- Acompanha o estado real do trabalho (sem estado próprio) e respeita as áreas seguras do celular.

## Beta 0.6.3 — Espaços de imagem
- Espaços reservados para cartas, itens, regiões, tavernas, hospedarias, mercado, oficina, banners, Deusa e bênçãos, profissões, placas de Rank, resultado da luta e emblema.
- `LOG_images.txt` reescrito: uma ficha com prompt completo para cada espaço.

## Beta 0.6.2 — Primeiras artes
- 12 artes no jogo: 3 avatares, 4 classes, cidade de Verena, Slime Azul, Coelho Chifrudo, Lobo Cinzento e verso das cartas (na abertura da luta).
- Imagens redimensionadas para `public/art/` e disponíveis offline.

## Beta 0.6.1 — Revisão e polimento
### Correções
- Trabalho: efeito ativo no início se perdia ao expirar; efeito usado no meio valia para o período inteiro; gastar Sorte refazia os sorteios já feitos.
- Formulário de criação e escolha de profissão não apagam mais ao trocar o tema, abrir avisos ou Ajustes.
- Duas abas abertas não sobrescrevem mais o progresso uma da outra.
- Backup importado com campos inválidos não trava o jogo; save ilegível agora é informado.
- Comida não pode ser gasta durante o trabalho nem com HP e Mana cheios; taverna e hospedaria não cobram nesse caso.
- Contratos de entrega agora avisam quando ficam prontos.
- Removida a confirmação de HP baixo citada na 0.6: nunca aparecia, pois a caça já é bloqueada abaixo de 25%.

### Polimento
- Vitórias comuns não geram mais notificação (o resultado aparece na arena; o GDD não lista esse aviso).
- Confirmação ao vender mais de uma unidade; Esc fecha janelas; barra de XP mostra "Nível máximo".
- Aviso de contrato pronto não mostra mais "0 Selos".

## Beta 0.6 — Oficina, Guilda, notificações e estatísticas
- Oficina agrupada em Mantimentos, Talismãs temporários (ATK, XP, Sorte) e Pacotes Comerciais (um por cidade, para venda).
- Mural da Guilda mostra uma seleção de 5 contratos por rotação, com categorias, e pode ser atualizado pagando uma taxa crescente.
- Contratos de Duelo & Escolta contra três NPCs com deck de classe; contrato de chefe da Hidra Criogênica.
- Títulos Veterano, Mestre de Armas e Lenda Viva.
- Novas notificações: exame liberado, rotação do mural, nova versão instalada e backup recomendado; resumo de trabalho expansível; prévia da recompensa no contrato concluído.
- Ficha com estatísticas do personagem (contadas a partir desta versão).

## Beta 0.5 — Idade, velhice e linhagem
- +1 ano por semana real desde a criação, com aviso de aniversário e tempo de vida na ficha.
- Alertas aos 80, 85 e 89 anos (110, 115 e 119 no nível 100).
- Morte por velhice aos 90 (120 no nível 100): o personagem é removido e vai para o Livro dos Heróis.
- Sucessor: título de linhagem, 50 Ouro + 25% da carteira; se o antecessor era Rank B ou superior, começa no Rank E com 150 PMG e ganha 5% de desconto na hospedaria.
- Backup passa a incluir o Livro dos Heróis. Aviso de subida de nível informa pontos e cartas liberadas.
- Atenção: personagens existentes passam a contar a idade desde a data em que foram criados.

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
