# Pendências e decisões — Beta 0.6.3 (GDD 0.3)

O GDD 0.3 consolida estes pontos; ao mudar um deles, atualizar os dois arquivos.

## Decididas pelo questionário (04/12/2026)
- HP/Mana no nível 100: Mágica 3.500/10.000; Física 10.000/3.500.
- Subir de nível restaura HP e Mana.
- Duração do Trabalho escolhida pelo jogador (15 min a 6 h).
- Contratos extras da Guilda mantidos.
- Idade, velhice e linhagem: implementados na Beta 0.5.

## Funções do GDD que ainda faltam
- Multi-língua: textos da interface e do extrato da carteira ainda não usam chaves de tradução. **Fase 0 (fundação) feita** na branch `i18n/fase-0-fundacao` (07/12/2026): `en.json`/`es.json` criados com as 22 chaves do pt-BR (valores ainda em português), carregador com fallback ativo → pt-BR → chave, idioma guardado no save (versão 3), seletor em Ajustes, números/datas/horas por `locale()` e teste de paridade. **Fase 1 feita** na branch `i18n/fase-1-ui-core` (07/12/2026): 317 chaves novas (242 UI, 64 core, 11 carteira; 22 → 339 chaves nos 3 arquivos, valores EN/ES ainda em português), UI/core/dinâmicos com `t()` e extrato da Carteira com chave + parâmetros e migração de transações antigas (Fase 1b). **Fase 3 feita** na branch `i18n/fase-3-espanol` (07/12/2026), criada a partir da branch da Fase 2 (`i18n/fase-2-english`, head ba47c05): `es.json` traduzido para Español (362 chaves; "Ouro" → Oro; "Guilda" → Gremio; `ui.create.sex` = "Género"; plural `.one`/`.other` com concordância; placeholders idênticos ao pt-BR; playthrough em ES por render, 92 testes passando). PR #4 aberta e merged na `main` (merge 77353ca7), por decisão do Pablo. **Fase 4, lote 1 feito** na branch `i18n/fase-4-lote-1-ids-migracao` (07/12/2026), a partir da `main` 77353ca7: IDs estáveis (slug do nome canônico em PT) + save v4, com 183 chaves `data.*` novas nos 3 arquivos (362 → 545, valores em PT por enquanto) e helper `src/core/data-names.ts` + `resolveParams()`. **Decisão do Pablo (07/12/2026): quebrar o save é aceitável** — save de versão anterior é incompatível e o jogo começa do zero (backup do save bruto é guardado antes de descartar); sem migração v3→v4, sem itens `legacy_*`. Faltam o lote 6 da Fase 4 (tradução dos valores `data.*` em EN e ES) e a Fase 5 (cartas). **Fase 4, lote 2 feito** na branch `i18n/fase-4-lote-2-categorias-r2` (07/12/2026), rebase do lote 2 sobre a `main` 5299e08 (base original `main` 8b66fcc; lote 1 já merged via PR #6): 21 chaves `data.*` de categorias e enums traduzidas em EN/ES (categorias de item/contrato, títulos de rank, classes, bênçãos da Deusa, stat Sorte); `pt-BR.json` idêntico; classe CSS do medalhão deriva do ID neutro (`.item.drops`); 117 testes passando. **Fase 4, lote 3 feito** na branch `i18n/fase-4-lote-3-monstros-regioes-cidades` (07/12/2026), criada a partir da branch do lote 2 (head fe666f2, PR do lote 2 ainda não aberto/mergeado): 52 chaves `data.*` de monstros (34), regiões (9) e cidades (9) traduzidas em EN/ES; nomes próprios de cidade (Verena, Kaelis, Zarik) não traduzem; chefes traduzem como o resto; em EN as regiões usam os nomes originais dos IDs; `pt-BR.json` idêntico; 122 testes passando. **Fase 4, lote 4 feito** na branch `i18n/fase-4-lote-4-itens-receitas-pergaminhos-r2` (07/12/2026), rebase do lote 4 sobre a `main` 2bb29fe (base original a branch do lote 3, head bfaf57e; lote 3 já merged via PR #9): 64 chaves `data.*` de itens (55 nomes), receitas (10 nomes + 4 textos de comida + 2 templates) e pergaminhos (3 rótulos) traduzidas em EN/ES, mais 1 chave nova nos 3 arquivos (`data.recipe.talisman_luck_suffix`, 545 → 546 chaves por arquivo); o texto da receita passou a resolver no idioma ativo a cada leitura (`get text()` em `src/core/rules.ts`) — antes era resolvido no import do módulo, sempre em PT; 129 testes passando.**Fase 4, lote 5 feito** na branch `i18n/fase-4-lote-5-contratos-profissoes-eventos-r2` (07/12/2026), rebase do lote 5 sobre a `main` a831f77 (base original a branch do lote 4, head e125977; lote 4 já merged via PR #10): 41 chaves `data.*` de contratos (15), profissões (5), eventos de trabalho (15) e benefícios de promoção (6) traduzidas em EN/ES, sem nenhuma chave nova; os parâmetros de notificação/carteira do trabalho passaram a guardar IDs (`event` em `progressWork`, `events` em `finishWork`) e `resolveParams` passou a resolver os dois na renderização, no idioma ativo (texto legado passa direto); o bloco de detalhes da notificação passou a usar `resolveParams` (`src/ui/views.ts:231`); `pt-BR.json` idêntico; 138 testes passando.**Fase 4, lote 6 feito** na branch `i18n/fase-4-lote-6-titulos-deusa-polimento-r2` (07/12/2026), rebase do lote 6 sobre a `main` f553c34 (base original a branch do lote 5, head 7a0e414; lote 5 já merged via PR #11): 3 chaves `data.*` de títulos de herdeiro traduzidas em EN/ES, sem nenhuma chave nova, mais a correção de `ui.create.heir_title` (ainda citava "Filho/Filha" em EN); Deusa, classes e títulos de rank re-confirmados traduzidos (lote 2); siglas ATK/XP confirmadas neutras nos 3 idiomas; varredura final por vazamento de PT em EN/ES em todas as 546 chaves (0 vazamentos — em EN só as siglas ficam iguais ao PT; em ES só 36 cognatos legítimos verificados um a um); playthrough em EN/ES por render, com troca de idioma no meio do jogo re-traduzindo o título de herdeiro e a notificação de herança; `pt-BR.json` idêntico; 152 testes passando. **Fase 4 fechada** (07/12/2026): todos os 184 valores `data.*` traduzidos em EN/ES; falta só a Fase 5 (cartas). **Fase 5 feita** na branch `i18n/fase-5-cartas-r2` (07/12/2026), rebase da Fase 5 sobre a `main` eced38f (base original a branch do lote 6, head d9c9bdf; lotes 2 a 6 já merged via PRs #7–#12): 390 chaves `data.card.*` novas nos 3 arquivos (546 → 936) — nomes das 195 cartas e textos de exibição dos 195 efeitos traduzidos em EN/ES; o `effect` de `cards.json` continua em PT e é o que o parser (`src/core/effects.ts`) lê — a exibição usa texto separado por chave (`cardName`/`cardEffectText` em `src/core/data-names.ts`), no deck, na arena, na mão e no log de combate; `effects.ts` e `cards.json` não foram tocados; números idênticos nos 3 idiomas; correção de "Mortalha Abisal" → "Mortaja Abisal" em ES; varredura final por vazamento de PT em EN/ES em todas as 936 chaves (0 vazamentos — em EN só as siglas ATK/XP e "Supernova" ficam iguais ao PT; em ES só 74 cognatos legítimos verificados um a um); `pt-BR.json` só ganhou as chaves novas (valores idênticos aos de `cards.json`); 160 testes passando. **Fase 5 fechada** (07/12/2026): todo o conteúdo de dados e de cartas está traduzido em EN/ES; falta só a Fase 6 (polimento e release). **Decidido com o Pablo (07/12/2026):** "Ouro" traduz para Gold (EN) / Oro (ES); siglas HP/Mana/XP/ATK/PMG/Selos mantidas.- Efeitos de cartas simplificados (lista abaixo).
- Balanceamento da progressão de 4 a 8 meses.
- Notificação de nova versão com botão "Atualizar Agora": hoje o PWA atualiza sozinho e apenas avisa.
- Artes finais: primeiro banner entregue — `IMG_BANNER_SUMMON` (07/12/2026, 1600x600, WebP 82, 156 KB), na tela de criação. Situação: 19 de 346 espaços entregues; faltam 327, incluindo os outros 6 banners (Memorial, Deck, Bolsa, Caçar, Trabalho, Guilda).
- Troca de avatar (função futura, a ser adicionada pelo Claude): as 6 novas opções já estão entregues em `public/art/` e registradas em `ART_READY` e `art-slots.ts` — M02/F02/N02 (remakes jovens) e M03/F03/N03 (avatares negros) — mas não aparecem na criação de personagem; a função de troca vai expô-las como opções. Para incluir as 6 novas opções na função de troca, o Claude deve ler estes documentos (GDD, CHANGELOG, GDD_GAPS.md, LOG_images.txt e o log de desenvolvimento): os arquivos estão em `public/art/` e os IDs em `ART_READY` e `art-slots.ts`. Os avatares originais M01/F01/N01 seguem intocados.

## Observações de balanceamento (para a revisão de progressão)
- Em simulação com deck automático no mesmo nível do chefe, a Hidra Criogênica venceu quase sempre (0–2% de vitória nas quatro classes) e Ignis também (0–25%). O Minotauro varia muito por classe (3–73%).
- Efeitos usados durante o trabalho valem a partir do próximo ciclo; os ativos no início valem até expirar.

## Decisões da Beta 0.6 (o GDD não define; aguardando revisão)
- Talismã da Fúria: 2 Presa de Lobo + 5 Minério de Cobre + 40 Ouro; +5% ATK por 30 min.
- Talismã do Saber: 2 Couro Leve + 5 Algodão Macio + 40 Ouro; +3% XP por 60 min.
- Talismã da Fortuna: 3 Gel de Slime + 5 Flor-de-Orvalho + 40 Ouro; +5 Sorte por 30 min.
- Usar o mesmo talismã ou pergaminho renova o tempo, sem acumular.
- Pacote de Verena: 10 Madeira de Carvalho, 10 Algodão Macio, 2 Couro Leve + 30 Ouro; vale 220.
- Pacote de Kaelis: 10 Pinho Prateado, 10 Lã-Flor Térmica, 2 Pele Invernal + 100 Ouro; vale 950.
- Pacote de Zarik: 10 Ébano Vulcânico, 10 Seda Ignífuga, 2 Cinza Demoníaca + 300 Ouro; vale 2400.
- Mural: 5 contratos por rotação (além dos aceitos); atualização custa 30/150/600 Ouro (Verena/Kaelis/Zarik) vezes o número da atualização na rotação; contratos já resgatados continuam concluídos até a rotação.
- Novos contratos: Escolta da Caravana (Verena, E), Procurado: Salteadores (Kaelis, C), Coração sob o Gelo (Kaelis, B), Duelo na Fronteira (Zarik, S).
- Duelistas: Mercenário Rival (Nv. 14), Líder dos Salteadores (Nv. 48), Caçadora de Recompensas (Nv. 82); exigem o contrato ativo.
- Título "Veterano" vale para os Ranks C e B.
- Backup recomendado a cada 7 dias sem exportação.

## Decisões da Beta 0.5
- O GDD não define: a linhagem é opcional na recriação; títulos "Filho/Filha/Cria de Nome" conforme o sexo; o desconto familiar soma com o desconto de Rank.

## Valores provisórios (o GDD não define)
- Curva de XP.
- HP/Mana no nível 0.
- Dano crítico base de 150%, somado a Poder e reduzido por Resistência.
- Atributos, HP e Mana dos monstros e instrutores; Ouro, XP e chance de drop.
- Receitas e preços de serviços/viagem.

## Efeitos de cartas simplificados
- Escudo de Mana (mage_36) funciona como barreira comum; mage_41 não converte bloqueio em Mana.
- mage_37 (bônus de fuga), phys_31 e bless_35 (redução de dano contínuo/maldição) aplicam só a barreira.
- Imunidades específicas valem contra qualquer efeito negativo; reneg_30 não ignora imunidades.
- reneg_38 aplica Sangramento ao ser jogada; phys_34 recupera Mana sem exigir bloqueio de magia.
- Armadilha: reduz o dano do inimigo no turno seguinte.
