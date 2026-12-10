# Brave Isekai RPG Desenvolvimento

## **Versão 0.3**

**Revisão:** 0.6.31 (10/12/2026) · **Jogo correspondente:** Beta 0.7
> **Como ler este documento:** o texto original continua sendo a visão do jogo. Os blocos **Atualização 0.3** registram o que já foi decidido ou implementado. **Provisório** é um valor assumido pelo Claude que ainda aguarda aprovação. **Pendente** ainda não está no jogo.

## **Histórico de Revisões**

| Revisão | Data | O que mudou |
| :---: | :---: | :---- |
| 0.2 | — | Documento base escrito pelo desenvolvedor. |
| 0.3 | 05/12/2026 | Respostas do questionário, funções das Betas 0.3 a 0.6.3, diretriz de imagens, valores provisórios e pendências. O Claude passa a manter o GDD. |
| 0.4 | 05/12/2026 | Novo sistema: Indicador Flutuante de Atividade (IFA), implementado na Beta 0.6.4. |
| 0.5 | 06/12/2026 | IFA com tempo, barra de progresso, painel de detalhes, mini eventos, aviso de Mana e avisos de eventos (Beta 0.6.5). |
| 0.5.1 | 06/12/2026 | Regra anti-manipulação: o IFA nunca revela eventos futuros; aviso de Mana passa a usar só o estado atual. |
| 0.5.2 | 06/12/2026 | Correção: mini eventos descontam HP e Mana na hora e geram notificação detalhada (Beta 0.6.6). |
| 0.5.3 | 07/12/2026 | Fundação da multi-língua — Fase 0 (Beta 0.7): `en.json`/`es.json` com as 22 chaves do pt-BR, carregador com fallback, idioma no save, seletor em Ajustes, formatação por `locale()` e teste de paridade. Sem mudança de texto visível. |
| 0.5.4 | 07/12/2026 | 5 novas opções de avatar (F02/N02 remakes jovens e M03/F03/N03 avatares negros) no estilo isekai jovem adotado; somam como opções, sem substituir M01/F01/N01. O remake jovem do aventureiro (M02) segue pendente e será feito separadamente. Futura função de troca de avatar exporá as novas opções. |
| 0.5.5 | 07/12/2026 | Multi-língua — Fase 1 (Beta 0.7): 317 chaves novas (242 UI, 64 core, 11 carteira) em `pt-BR.json`/`en.json`/`es.json`; UI, core e dinâmicos passam a usar `t()`; extrato da Carteira guarda chave + parâmetros (Fase 1b) e migra transações antigas. Valores EN/ES ainda em português; tradução vem nas Fases 2 e 3. Sem mudança de texto visível em pt-BR (verificado por render antes/depois). |
| 0.5.6 | 07/12/2026 | Multi-língua — Fase 2 (Beta 0.7): as 339 chaves do `en.json` traduzidas para English ("Ouro" → Gold; siglas HP/Mana/XP/ATK/PMG/Selos mantidas); `pt-BR.json` e `es.json` não mexidos. Teste de paridade continua passando; playthrough em EN por render (74 testes passando). |
| 0.5.7 | 07/12/2026 | Multi-língua — Fase 2, follow-up (Beta 0.7): 23 chaves novas nos 3 arquivos (339 → 362) corrigindo as lacunas em PT achadas no playthrough em EN — título "Atributos", opções de sexo, chips "{gold} Ouro", rótulos "Selos", filtro de notificações e literais soltos ("Nv.", "anos", "até", "{days} d", ciclo do IFA, benefícios do herdeiro) — e plural `.one`/`.other` ("1 free points", "Victory in 1 turns"). `pt-BR.json` idêntico (só adições); `es.json` com valores em PT como placeholder (Fase 3). Playthrough em EN por render (81 testes passando). |
| 0.5.8 | 07/12/2026 | Multi-língua — Fase 3 (Beta 0.7): as 362 chaves do `es.json` traduzidas para Español ("Ouro" → Oro; "Guilda" → Gremio; `ui.create.sex` = "Género"; plural `.one`/`.other` com concordância); `pt-BR.json` e `en.json` não mexidos. Teste de paridade continua passando; playthrough em ES por render (92 testes passando). |
| 0.5.9 | 07/12/2026 | Multi-língua — Fase 4, lote 1 (Beta 0.7): IDs estáveis + save v4. 183 chaves `data.*` novas nos 3 arquivos (362 → 545, valores em PT por enquanto); core passa a trabalhar com IDs (`findMonsterById`, `countItem(id)`, `craft(c, recipeId)`, `startWork(c, professionId)`); save sobe para a versão 4 e save antigo é incompatível (começa do zero, decisão do Pablo). Nenhum texto visível muda nos 3 idiomas (verificado por render contra a `main` 77353ca7). |
| 0.5.10 | 07/12/2026 | Arte — banner de invocação `IMG_BANNER_SUMMON` entregue (Beta 0.7): círculo de invocação luminoso no piso do templo com pilar de luz, 1600x600 (8:3), WebP qualidade 82, 156 KB; registrado em `ART_READY` e a tela de criação passa a exibir a arte em vez da etiqueta de espaço reservado. `LOG_images.txt` regerado: 346 espaços, 19 entregues, 327 pendentes. |
| 0.6.0 | 07/12/2026 | Multi-língua — Fase 4, lote 2 (Beta 0.7): 21 chaves `data.*` de categorias e enums traduzidas em EN/ES (categorias de item/contrato, títulos de rank, classes, bênçãos da Deusa, stat Sorte); `pt-BR.json` idêntico. A fiação por chave já existia desde o lote 1 (`categoryOf`, `rankTitle`, `classLabel`, `goddessName`/`goddessDescription`, `activityKey`); classe CSS do medalhão deriva do ID neutro (`.item.drops`). Testes 117 passando; playthrough em EN/ES por render. |
| 0.6.1 | 07/12/2026 | Multi-língua — Fase 4, lote 3 (Beta 0.7): 52 chaves `data.*` de monstros (34), regiões (9) e cidades (9: desc/taverna/hospedaria) traduzidas em EN/ES; nomes próprios de cidade (Verena, Kaelis, Zarik) não traduzem; chefes traduzem como o resto. Em EN, as regiões usam os nomes originais em inglês dos IDs; `pt-BR.json` idêntico. Testes 122 passando; playthrough em EN/ES por render. |
| 0.6.2 | 07/12/2026 | Multi-língua — Fase 4, lote 4 (Beta 0.7): 64 chaves `data.*` de itens (55 nomes), receitas (10 nomes + 4 textos de comida + 2 templates) e pergaminhos (3 rótulos) traduzidas em EN/ES, mais 1 chave nova (`data.recipe.talisman_luck_suffix`, o " de" do talismã de Sorte, que em EN não existe); o texto da receita passa a resolver no idioma ativo a cada leitura (antes era resolvido no import do módulo, sempre em PT). Testes 129 passando; playthrough em EN/ES por render. |
| 0.6.3 | 07/12/2026 | Multi-língua — Fase 4, lote 5 (Beta 0.7): 41 chaves `data.*` de contratos (15), profissões (5), eventos de trabalho (15) e benefícios de promoção (6) traduzidas em EN/ES, sem nenhuma chave nova; parâmetros de notificação/carteira do trabalho passam a guardar IDs (`event`, `events`) e a resolver na renderização (`resolveParams`); `pt-BR.json` idêntico. Testes 138 passando; playthrough em EN/ES por render. |
| 0.6.4 | 07/12/2026 | Multi-língua — Fase 4, lote 6 (Beta 0.7): títulos de herdeiro (`data.heir_title.*`, 3) traduzidos em EN/ES, mais 1 chave fora de `data.*` (`ui.create.heir_title`, que ainda citava "Filho/Filha" em EN); Deusa, classes e títulos de rank re-confirmados traduzidos (lote 2); siglas ATK/XP confirmadas neutras nos 3 idiomas; varredura final por vazamento de PT em EN/ES em todas as chaves (0 vazamentos — em EN só as siglas ficam iguais ao PT; em ES só 36 cognatos legítimos). **Fase 4 fechada.** Testes 152 passando; playthrough em EN/ES por render, com troca de idioma no meio do jogo. |
| 0.6.5 | 07/12/2026 | Multi-língua — Fase 5 (Beta 0.7): 390 chaves `data.card.*` novas nos 3 arquivos (546 → 936) — nomes (195) e textos de exibição dos efeitos (195) das cartas traduzidos em EN/ES; a carta exibida usa `cardName`/`cardEffectText` no idioma ativo (deck, arena, mão e log de combate); o parser de efeitos continua lendo o `effect` em PT de `src/data/cards.json` (decisão da Fase 5, opção (a) do plano — texto de exibição separado, sem refatorar o parser). Testes 160 passando; playthrough em EN/ES por render. |
| 0.6.6 | 07/12/2026 | Multi-língua — Fase 6, polimento e release (Beta 0.7): paridade final nos 3 arquivos (937 chaves por idioma, 0 falta/sobra/placeholder divergente), varredura final por vazamento de PT em EN/ES em todas as chaves (0 vazamentos), playthrough final nas 3 línguas com troca de idioma no meio do jogo e reabertura com save v4, correção do rótulo do seletor de idioma (nova chave `ui.settings.language`), `index.html`/`manifest` atualizados para a Beta 0.7 e aviso de nova versão (`system.updated`) confirmado. **Multi-língua fechada.** Testes 175 passando; playthrough nas 3 línguas por render. |
| 0.6.7 | 07/12/2026 | Seletor de idioma visível na criação de personagem (Beta 0.7): controle segmentado (Português / English / Español) logo abaixo do banner, com o idioma atual marcado; trocar o idioma redesenha a criação no novo idioma na hora. O mesmo componente substitui o `<select>` escondido em Ajustes. A chave `ui.settings.language` já existia desde a Fase 6 (937 chaves por idioma, sem chave nova neste passo — mesmos valores nos 3 idiomas); rótulo de exibição do pt-BR encurtado de "Português (Brasil)" para "Português" (só afeta o seletor). Sem paleta nova: usa as variáveis do tema atual (`.tabs`/`.lang-picker`). Testes 178 passando (175 anteriores + 3 novos); playthrough no navegador recomendado. |
| 0.6.8 | 07/12/2026 | Artes da Deusa na criação de personagem (Beta 0.7): `IMG_GODDESS_PORTRAIT` (1024x1024, WebP 82, 199 KB) e as 3 bênçãos `IMG_BOON_WEALTH` (512x512, 53 KB), `IMG_BOON_DIVINE_POWER` (512x512, 36 KB) e `IMG_BOON_WORKER` (512x512, 61 KB) — todas geradas com o prompt da ficha do `LOG_images.txt` e registradas em `ART_READY`; a tela de criação (passo 3, "O Bônus da Deusa") passa a exibir as artes em vez das etiquetas de espaço reservado. `LOG_images.txt` regerado: 346 espaços, 23 entregues, 323 pendentes. |
| 0.6.9 | 07/12/2026 | Avatares negros na criação de personagem (Beta 0.7): M03/F03/N03 passam a ser opções iniciais na criação (inclusão, decisão do Pablo, 07/12/2026) — a criação passa a mostrar 6 avatares (M01/F01/N01 + M03/F03/N03, grade 3x2), com os IDs `avatar_07`/`avatar_08`/`avatar_09` (os mesmos já usados no branch preparado `art/avatar-pacotes-nivel`); M02/F02/N02 seguem só para a futura troca de avatar. 3 chaves novas `ui.avatar.avatar_07/08/09` nos 3 idiomas (937 → 940 chaves, paridade mantida; rótulos espelham os de avatar_01/02/03). Testes 179 passando. |
| 0.6.10 | 07/12/2026 | Carta da Deusa na criação de personagem (Beta 0.7): o retrato `IMG_GODDESS_PORTRAIT` no passo 3 ("O Bônus da Deusa") vira um botão que abre um modal com a lore canônica — o herói morre por engano, a Deusa pede desculpas, o envia a Eloria, concede uma bênção e dá a missão de derrotar o Lorde Demônio — e, no final, as 3 bênçãos com nome e descrição. Dica "Toque para conhecer a Deusa" abaixo do retrato. 5 chaves novas `ui.create.goddess.*` nos 3 idiomas (940 → 945 chaves, paridade mantida); o modal funciona no idioma ativo e fecha pelo × e por Escape, como os demais. Testes 183 passando (179 + 4 novos). |
| 0.6.11 | 07/12/2026 | Deusa: retrato grande com brilho + botão "Fale com a Deusa" + novo banner na carta (Beta 0.7): correção do retrato que a PR #17 tinha encolhido ao enrolá-lo num `<button>` (o navegador colapsa o `<div>` da arte dentro do botão, pois o `<img>` absoluto não lhe dá tamanho) — o retrato volta solto, no tamanho de antes, com brilho dourado celestial animado; abaixo dele, um botão "Fale com a Deusa" abre o modal, que agora mostra o novo banner `IMG_GODDESS_BANNER` (1600x600, WebP 82, 158 KB) + a lore, sem repetir as bênçãos (a tela anterior já as explica). Chave `ui.create.goddess.hint` removida e `ui.create.goddess.talk` criada (945 chaves por idioma, sem mudança no total). `LOG_images.txt` regerado: 347 espaços, 24 entregues, 323 pendentes. |
| 0.6.12 | 07/12/2026 | Cartas de lore dos 6 avatares da criação (Beta 0.7): os rótulos genéricos repetidos (Aventureiro/Aventureira/Andarilho) viram nomes próprios — Ren (M01), Aiko (F01), Sora (N01), Malik (M03), Amara (F03) e Noa (N03) — cada um com título e lore da vida no nosso mundo antes de renascer em Eloria (morte por engano, conforme a lore canônica da Deusa). O retrato de cada avatar vira um botão que abre a carta/modal com retrato grande, nome, título, 2 parágrafos da lore e o botão "Escolher este herói" (seleciona o avatar e fecha). Cada avatar tem ainda um botão explícito "Conhecer o herói" abaixo do nome (mesmo padrão do botão "Fale com a Deusa") que abre a mesma carta; a dica genérica abaixo da grade foi removida por redundância. 20 chaves novas por idioma (945 → 965 chaves, paridade mantida; nomes próprios idênticos nos 3 idiomas); IDs avatar_01-03 e 07-09 não mudam; M02/F02/N02 seguem só para a futura troca de avatar. Nenhuma arte nova. Testes 193 passando (186 + 7 novos). Revisão de polimento na branch: a regra do retrato grande ganhou escopo só na carta do avatar (a versão sem escopo venceria `.fighter .art` e alargaria os retratos da arena de 130px para 220px), cada botão ganhou aria-label próprio com nome + título, o botão "Escolher este herói" ficou em largura total, o título centralizado, e o ES da Amara trocou "viandas" por "comida". Errata (0.6.17): o total correto no merge era 193, não 190 — a conta "(183 + 7)" ignorava os 3 testes da Deusa v2 (183+3=186). |
| 0.6.13 | 07/12/2026 | Layout do passo 3 da criação (Beta 0.7): o banner wide `IMG_GODDESS_BANNER` vira o herói do passo 3 — grande, largura total do cartão, com o brilho celestial animado — e o retrato `IMG_GODDESS_PORTRAIT` sai do passo 3 e passa a ser a imagem do modal da carta (grande, 280px), para a Deusa não aparecer duplicada na mesma tela; o botão "Fale com a Deusa" fica abaixo do banner. Os 3 ícones das bênçãos foram refeitos com fundo claro em tons de marfim e dourado (novo formato `icon-light` em `scripts/art-log.ts`/`src/data/art-slots.ts`, só as 3 fichas mudam de fundo — os demais ícones seguem com fundo escuro), pois o fundo preto destoava do cartão claro; mesmos IDs, 512x512, WebP 82. `LOG_images.txt` regerado: 347 espaços, 24 entregues, 323 pendentes (só os 3 prompts mudaram). |
| 0.6.14 | 07/12/2026 | Temas temáticos (Beta 0.7): o claro/escuro vira 3 temas inspirados em animes — Caçador de Goblins (Goblin Slayer, escuro: aço e couro, texto osso, vermelho sangue), Renascimento (Mushoku Tensei, claro e luminoso, o `:root` de antes, padrão) e Aincrad (Sword Art Online, azul-aço e ciano) — cada um com paleta própria em `src/style.css` (`:root[data-theme=<id>]`). O jogador escolhe o tema na criação de personagem, logo abaixo do seletor de idioma, no mesmo controle segmentado (nome + descrição do tema ativo), e pode trocar depois em Ajustes; a escolha vive só no `localStorage` (mesma chave `brave-isekai-theme`, novo módulo `src/core/themes.ts`), sem mudança no save — valores legados 'dark'/'light' são mapeados para Goblin/Renascimento. O botão sol/lua da barra superior sai (chave `ui.aria.theme` apagada). O passo 1 da criação vira a frase isekai "Como deseja se chamar em sua nova vida?" ("What would you like to be called in your new life?" / "¿Cómo deseas que te llamen en tu nueva vida?"). 7 chaves novas `ui.theme.*` nos 3 idiomas (965 → 971 chaves, paridade mantida; "Aincrad" é idêntico nos 3 idiomas). Nenhuma arte nova. Testes 201 passando (193 + 8 novos em `src/core/themes.test.ts`). Revisão do Pablo no preview ao vivo: os dois seletores empilhavam e poluíam a criação — idioma e tema agora dividem uma barra enxuta (`.prefs-bar`) com rótulos curtos em caixa alta ("Idioma"/"Tema") e chips menores que quebram linha em vez de rolar; cada botão de tema ganhou um ponto de cor (`swatch` em `THEMES`) e a descrição do tema some na criação (segue em Ajustes, com o título longo). Nova chave `ui.theme.label` ("Tema"/"Theme", idêntica em PT e ES — allowlist ES) e 971 → 972 chaves por idioma. Polimento (feedback do Pablo nos prints do preview): paletas harmonizadas por tema — Goblin só bronze/vermelho sangue, Renascimento um pouco mais quente (rosa `#e83a80`, dourado `#e89b00`), Aincrad só azul-aço/ciano sem roxo — e a aura dourada pulsante da Deusa virou moldura fina na cor do tema + brilho diagonal (`goddess-shine`) que atravessa o retrato e o banner; a sombra do cartão selecionado virou `color-mix` com o `--pink` do tema. Decisão (08/12/2026, Pablo): os 3 temas são os **temas iniciais gratuitos**, disponíveis desde o nível 0; novos temas serão **desbloqueados por nível, como os avatares desbloquearão**, e selecionados num **menu de personalização no perfil do personagem** (ficha do herói, junto com a troca de avatar) — a implementar; os níveis exatos de cada pacote futuro ficam para definir quando os novos temas forem criados, e por enquanto a troca segue na criação e em Ajustes. |
| 0.6.15 | 08/12/2026 | Artes — monstros, regiões, locais e banners de telas (Beta 0.7): 54 imagens entregues de uma vez, todas com o prompt completo da ficha do `LOG_images.txt` e registradas em `ART_READY` (total do pacote ~10,4 MB, WebP qualidade 82) — 31 monstros (768x768): Goblin Batedor, Javali Blindado, Treant Jovem, Esqueleto Guardião, Gárgula de Pedra, Minotauro de Pedra, Lobo Invernal, Elemental de Gelo, Yeti das Neves, Harpia Tempestuosa, Bandido Renegado, Grifo Real, Golem de Mitril, Wyvern Glacial, Hidra Criogênica, Cão Infernal, Cavaleiro do Abismo, Quimera Ígnea, Salamandra Gigante, Golem de Obsidiana, Dragão Vermelho Jovem, General Demônio, Arquilich Abissal, Ignis (Dragão Imperador) e os 7 duelistas/examinadores da Guilda (Instrutor Novato, Javali Blindado Alfa, Examinador de Kaelis, Comandante da Guilda, Mercenário Rival, Líder dos Salteadores, Caçadora de Recompensas); 9 regiões (1600x600): Campos Esmeralda, Bosque das Sombras, Ruínas do Antigo Altar, Pinheiros Gélidos, Desfiladeiro do Vento, Mina Cristalina, Planície de Cinzas, Cratera de Drakkar, Cidadela do Eclipse; 8 locais (1600x900): tavernas e estalagens de Verena, Kaelis e Zarik, Mercado e Oficina; 6 banners de telas (1600x600): Memorial, Deck, Bolsa, Caçar, Trabalho e Guilda. `LOG_images.txt` regerado: 347 espaços, 78 entregues, 269 pendentes. Nota de reconciliação (0.6.17): os "31 monstros" são a contagem do lote — 24 monstros + 7 duelistas/examinadores da Guilda; os 3 monstros de Campos Esmeralda (Slime Azul, Coelho Chifrudo, Lobo Cinzento) já haviam sido entregues na Beta 0.6.2; o grupo 2 do `LOG_images.txt` tem 34 espaços, 0 pendentes. |
| 0.6.16 | 08/12/2026 | Artes — resto do grupo 3 (Beta 0.7): 16 imagens, fechando o grupo 3 — 5 profissões (512x512, WebP 82: Flores, Minérios, Agricultura, Lenhador, Algodão) refeitas com fundo claro marfim/dourado (mesmo tratamento dos ícones das bênçãos, a pedido do Pablo — fundo escuro ficava feio nos cartões claros; novo uso do formato `icon-light`, antes só das bênçãos), 7 emblemas de rank da Guilda (512x512: F madeira com estrela, E cobre, D ferro, C prata, B ouro, A mitril com asas, S adamantina com ouro e aura; sem letras renderizadas, ranks distinguíveis pelo material) e 4 resultados de luta (1600x900: Vitória, Derrota, Empate, Fuga). Registradas em `ART_READY` (total 94). `LOG_images.txt` regerado: 347 espaços, 94 entregues, 253 pendentes (grupo 3 zerado). |
| 0.6.17 | 08/12/2026 | Correção dos 56 achados da auditoria da `main` (Beta 0.7, GDD 0.6.16): 2 críticos, 10 altos, 21 médios e 23 baixos, na branch `fix/auditoria-56-achados`, sem merge, por decisão do Pablo (08/12/2026, "use suas sugestões"). Código: Cataclismo Supremo (`mage_30_apocalypse_nova`) com mana 1 → 1.000 (`cards.json`); curva de XP nova — XP para o próximo nível = 100 + nível² × 10 + nível × 60 (total 0→100: 3.590.500 XP; ~6 meses a 20 lutas/dia, meio da meta de 4–8 meses); Poder Divino +15% contra qualquer monstro e +5% adicional contra chefes (20% no total); `sw.js`/`package.json` em 0.7; formato `class-768` separado da Deusa (`LOG_images.txt` regerado — só as 4 fichas de classe mudaram, 1024→768); ícones 192/512 no manifest; código e chaves mortos removidos. i18n: 969 chaves por idioma — "Maná" corrigido em ES (16 chaves, grafia padronizada), benefícios de promoção com os títulos e o desconto de 5% dos ranks E, D e C, chaves mortas `ui.deck.locked_level`/`ui.hunt.locked` removidas, `app.title` removida. Testes: 298 passando (202 + 96 novos — jsdom + `main.test.ts`, exame/promoção, travas de viagem, combate por branch, efeitos simplificados, `tsc` passa a incluir os testes). Documentação (esta revisão): errata da 0.6.6 (save da Beta 0.6.6 é descartado, não mantido — ver §Notificações), errata da contagem de testes da 0.6.12 (193, não 190), reconciliação dos "31 monstros" da 0.6.15 (24 + 7 duelistas/examinadores); materiais reais das placas de rank na tabela da Guilda; desconto de 5% documentado para os ranks E, D e C; fuga por Sorte alinhada ao comportamento real (só via Fumaça de Fuga); "Tema" removido do Menu Barra Superior; Estado do Projeto alinhado à Beta 0.7; `GDD_GAPS.md` com cabeçalho Beta 0.7 e visão online do Pablo registrada (plano guardado); entrada em região um nível antes do mínimo documentada; Kaelis "Guilda (Ranks C a A)" → "Ranks C a B" (não há contrato de Rank A); pasta legada de 34 MB mantida como backup intencional; dona da troca de avatar: Lume. Decisões do Pablo aplicadas: XP rebalanceada; desconto de 5% mantido para E, D e C; Poder Divino 20% contra chefes; troca de avatares NÃO implementada agora (segue pendente). |
| 0.6.18 | 08/12/2026 | Redesenho dos mini eventos de trabalho (Beta 0.7), na branch `feature/trabalho-mini-eventos-v2`, por decisão do Pablo (08/12/2026, "Redesenhar com postura e escolhas"): postura ao iniciar (Cauteloso/Equilibrado/Ambicioso — chances de evento, dano e recompensa), trava de HP (não começa com HP ≤ 30% do máx; o trabalho encerra quando um evento deixa o HP ≤ 30% — fim do piso de 1 HP), eventos com escolha na volta (o trabalho pausa no evento, UMA só notificação, 2 opções: segura vs ousada nos ruins, itens vs XP nos bons) e sem repetição do mesmo evento ruim em ciclos consecutivos. i18n: 23 chaves novas nos 3 idiomas (969 → 992, paridade mantida). Testes: 311 passando (298 + 13 novos); `npm run build` OK. |
| 0.6.19 | 08/12/2026 | Opção 2, Fase 0 — espécie e elemento nos monstros (Beta 0.7), na branch `feature/opcao2-fase0-especie-elemento`, por decisão do Pablo (08/12/2026, implementar todas as fases da Opção 2 — Estratégia por Preparação): os 27 monstros de `REGIONS` ganham `species` e `element` opcionais em `src/core/monsters.ts` (IDs estáveis, slug do nome canônico em PT; fonte: Bestiário v1.2), exibidos na tela de Caçar como "Espécie · Elemento" (`ui.hunt.species_element`, via `speciesName`/`elementName` em `src/core/data-names.ts`); examinadores e duelistas ficam sem os campos. Só dados + exibição: nenhum comportamento de combate muda (sem mudança em curvas de HP/Mana, deck, cartas, ouro/XP ou save). i18n: 19 chaves novas nos 3 idiomas (992 → 1011, paridade mantida — 12 `data.species.*`, 6 `data.element.*`, 1 `ui.hunt.species_element`). Testes: 314 passando (311 + 3 novos em `src/core/monsters-species.test.ts`); `npm run build` OK. Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.20 | 08/12/2026 | Opção 2, Fase 1 — Waifu como companheira (Beta 0.7), na branch `feature/opcao2-fase1-waifu`, empilhada sobre a branch da Fase 0 (sem merge — PR #24 segue aberta sem merge, por decisão do Pablo de terminar todas as fases e mergear juntas, em ordem): as 6 Waifus do catálogo viram companheiras de luta, não cartas — Elena (Serena, Luz, Verena; Rank F), Sylphie (Serena, Vento, Kaelis; nível 36), Ignis-Lia (Brava, Fogo, Verena; Rank D), Morgana (Brava, Escuridão, Zarik; nível 71 + Rank A), Freya (Equilibrada, Água, Kaelis; nível 36) e Kaelen (Equilibrada, Terra, Zarik; nível 71 + Rank A). Cada uma dá uma passiva permanente e intervém sozinha 1x por luta (HP < 30% ou turno 8); afinidade 1–5 por vitória com a Waifu equipada escala a intervenção (×1 + 0,05 por nível de afinidade) e dá skin cosmética no nível 5. Todos os valores de intervenção são [PROV]. Escolha/troca na ficha do herói (só desbloqueadas; bloqueadas mostram o requisito); retratos 768x1024 das 6 entregues. Sem quebra de save (campos `waifu`/`waifuAffinity` opcionais; saves antigos = sem companheira). Sem mudança em curvas de HP/Mana, deck, cartas, ouro/XP ou trabalho. i18n: 41 chaves novas nos 3 idiomas (1011 → 1052, paridade mantida — 1 `data.element.luz`, 24 `data.waifu.*`, 8 `ui.hero.waifu_*`, 6 `core.combat.waifu_*`, 2 `core.error.waifu_*`; os 6 nomes são idênticos em EN/ES, os 6 papéis e "Luz" idênticos em ES, "Bloqueada" idêntica em ES). Testes: 345 passando (314 + 31 novos em `src/core/waifus.test.ts`); `npm run build` OK. Arte: 6 retratos entregues (`IMG_WAIFU_*`, formato novo `portrait-768`, `LOG_images.txt` regerado — 353 espaços, 100 entregues). |
| 0.6.23 | 08/12/2026 | Opção 2, Fase 4 — Governança automática dos chefes e contratos por espécie/elemento (Beta 0.7), na branch `feature/opcao2-fase4-governanca-contratos`, empilhada sobre a branch da Fase 3 (head remoto `2bbbfca`; sem merge — PRs #24, #25, #26 e #27 seguem abertas sem merge, por decisão do Pablo de terminar todas as fases e mergear juntas, em ordem; com esta fase, a Opção 2 está completa e pronta para revisão e merges em ordem): os 3 chefes usam a Governança 1x no turno 8, automaticamente (Minotauro de Pedra — Colapso Sísmico, 730 de dano; Hidra Criogênica — Dilúvio Glacial, 965 de dano + −25% de Poder/Resistência do herói por 3 turnos; Ignis — Decreto do Imperador, 1300 de dano + Queimadura Abissal de 100 por turno por 3 turnos; valores do catálogo v1.2, [PROV]); a postura do herói se aplica ao dano da Governança (a Governança é o ataque do próprio chefe — diferente da intervenção da Waifu, que age sozinha e não segue a postura). Contratos da Guilda ganham os campos opcionais `species`/`element`: `recordKill` casa pelo nome exato (comportamento antigo, preservado) ou pela espécie/elemento do abatido; 4 contratos novos no mural (Feras à Solta — 6 Feras, Verena Rank F; Mortos que Andam — 3 Mortos-Vivos, Verena Rank D; Maré Hostil — 4 monstros de Água, Kaelis Rank C; Filhos do Abismo — 4 Demônios, Zarik Rank B), com a linha do alvo mostrando espécie/elemento na Guilda. Sem quebra de save (nenhum campo novo no save — só dados de monstros/contratos). Sem mudança em curvas de HP/Mana, deck, cartas, ouro/XP ou trabalho. i18n: 12 chaves novas nos 3 idiomas (1074 → 1086, paridade mantida — 4 `data.contract.*`, 3 `data.governance.*.name`, 3 `core.combat.governance_*`, 2 `ui.guild.kill_*`; "Colapso Sísmico" e "Derrotar {amount}× {species}" idênticos em ES). Testes: 399 passando (378 + 21 novos em `src/core/governanca-contratos.test.ts`); `npm run build` OK. Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.24 | 09/12/2026 | Redesign da Companheira (Beta 0.7), na branch `feature/companheira-deck-compacta`, a partir da main `dc5f8d9` (Opção 2 completa, GDD 0.6.23), por decisão do Pablo (09/12/2026, protótipo aprovado — card compacto ~245 px): a escolha/troca das 6 Waifus sai da ficha do Herói e vive numa aba própria `Companheira` no Deck — o Deck ganha abas Cartas / Preparação (presets) / Companheira (`deckTab` opcional em `UiState`, sem campo no save); no Herói só aparece a ativa, em resumo compacto (botão "Trocar no Deck"), e nada aparece se nenhuma foi escolhida. Card compacto (~200 px, retrato lateral 96 px, 1 coluna no celular / 2 no desktop): passiva e intervenção em blocos separados (`waifuPassive`/`waifuIntervention` em `data-names.ts`, separadas da `data.waifu.*.desc` por marcador, sem chave nova); bloqueada com cadeado, requisito e barra de progresso até ele (nível e/ou rank). Nenhuma mecânica muda (desbloqueio, afinidade, seleção, valores de passiva/intervenção, ouro/XP, save). i18n: saldo +6 chaves por idioma (1086 → 1092 — 7 novas `ui.deck.tab_*`/`ui.deck.companion_hint`/`ui.hero.waifu_*`, menos a morta `ui.hero.waifu_none`; "Cartas" idêntico em ES, allowlist atualizada; paridade mantida, `data.*` segue 624). Testes: `waifus.test.ts` atualizado para o novo lugar da escolha (aba Companheira, Herói sem lista, resumo da ativa) + teste da separação passiva/intervenção nos 3 idiomas; contagens fixas em `fase6.test.ts` 1086 → 1092. **Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — validar `npm test` e `npm run build` antes do merge). Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.25 | 09/12/2026 | Ajustes da Companheira antes do merge (Beta 0.7), na branch `feature/companheira-deck-compacta`, sobre o commit `58abe3ae` (redesign 0.6.24), por pedido do Pablo (09/12/2026): (1) botão Remover — novo mecanismo `clearWaifu` (`src/core/waifus.ts`) que zera a ativa e mantém a afinidade de cada Waifu intacta (idempotente); botão no resumo da ativa no Herói e no card da ativa na aba Companheira do Deck (`data-waifu-remove`, tratado em `src/main.ts`); depois de remover, o Herói volta a não mostrar nenhum card de companheira. (2) Regra dos elementos aplicada às Waifus: só monstros e chefes têm elemento — as Waifus passam a exibir a CLASSE no lugar do elemento (papel · classe · cidade): Elena Abençoada, Sylphie Mágica, Ignis-Lia Mágica, Morgana Renegada, Freya Abençoada, Kaelen Física (campo `gameClass` novo em `WAIFUS`, exibido via `classLabel`; o campo `element` interno foi mantido como dado legado, sem exibição e sem uso no cálculo — o dano da intervenção é uma tabela por ID em `combat.ts`). Nenhuma outra mecânica muda. i18n: +1 chave por idioma (1092 → 1093 — `ui.hero.waifu_remove`: "Remover"/"Remove"/"Quitar"; paridade mantida, `data.*` segue 624). Testes: `waifus.test.ts` com testes de remover (afinidade preservada, idempotente, reescolha) e de classe no lugar do elemento nos 3 idiomas; contagens fixas em `fase6.test.ts` 1092 → 1093. **Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — validar `npm test` e `npm run build` antes do merge). Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.26 | 09/12/2026 | Batalha polida (Beta 0.7), na branch `feature/batalha-polida-0-6-26`, a partir da main `b6dc1a3` (cartas básicas 01-15, GDD 0.6.25), por pedido do Pablo (09/12/2026, print da arena ao vivo): a tela de batalha fica mais bonita e polida, sem mudar combate. O botão Pular sai (só Fugir + velocidade 2×); a companheira ganha chip permanente (retrato, passiva, Pronta/Usada) e destaque na intervenção (tela escurece, retrato grande, nome + descrição, com o passo marcado no `Frame` e 2× mais tempo na tela); a carta jogada não mostra mais o rótulo `IMG_CARD_*` (ícone limpo quando não há arte — a Aura Protetora já tem arte desde o commit das 15 básicas); animações por passo (balanço, avanço, tremor, dano flutuante, virada da carta, brilho da barreira, pulso de HP baixo, selo de turno) e mini-log das 3 últimas entradas com a intervenção em destaque. Fugir encerra a exibição da luta e volta para Caçar — a luta é pré-simulada e o resultado já foi aplicado quando a caçada começou, então o botão não muda recompensa, HP ou Mana. Sem quebra de save (só o estado de UI `Replay.waifu?` e o campo opcional `Frame.waifu?`, fora do save). i18n: saldo +4 chaves por idioma (1093 → 1097 — 5 novas `ui.arena.*` menos a morta `ui.arena.skip`; paridade mantida, `data.*` segue 624). Testes: arquivo novo `src/core/batalha-polida.test.ts` (passo da intervenção marcado, arena sem Pular, Fugir + 2×, chip, destaque, mini-log, carta sem rótulo, HP baixo) e contagens fixas em `fase6.test.ts` 1093 → 1097. **Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — validar `npm test` e `npm run build` antes do merge). Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.27 | 09/12/2026 | Ajustes da batalha (Beta 0.7), na branch `feature/batalha-ajustes-0-6-27`, a partir da main `2d04835` (195 artes de cartas completas, GDD 0.6.26), por pedido do Pablo (09/12/2026, teste ao vivo da batalha polida): a barreira passa a aparecer — o `Frame` carrega a maior barreira ativa de cada lado (`shield`), o valor aparece no herói enquanto durar e a quebra tem efeito próprio (rachadura + entrada "A barreira de {name} quebrou!" no log, nova chave `core.combat.shield_break`); o crítico ganha efeito próprio (número maior e dourado, selo CRÍTICO! e tremor mais forte, com o passo marcado no `Frame` — `crit`); o chip separa a passiva (sempre ativa, com rótulo) do estado da intervenção ("Intervenção pronta/usada", chaves novas, e as mortas `ui.arena.waifu_ready`/`waifu_used` saem); a intervenção entra como uma carta jogada (retrato, nome e habilidade deslizando/virando no centro, fundo escurecido só como pano de fundo); e o botão Log abre a tela só do log, com o histórico completo organizado por turno (intervenção, crítico e barreira quebrada marcados) e a reprodução pausada enquanto ela está aberta. **Causa da barreira invisível:** o `Frame` não carregava nenhum dado de barreira — a arena só adivinhava pelo tipo da carta do passo (brilho por um passo, sem valor, e nada quando a barreira absorvia o ataque do inimigo). Sem quebra de save (só campos opcionais novos no `Frame` e o estado de UI `Replay.log?`, fora do save). i18n: saldo +8 chaves por idioma (1097 → 1105 — 10 novas menos as 2 mortas; paridade mantida, `data.*` segue 624; "Log" idêntico em EN). Testes: arquivo novo `src/core/batalha-ajustes.test.ts` (barreira no `Frame` com valor, quebra no log e na arena, crítico marcado, chip, Waifu como carta, tela de Log) e contagens fixas em `fase6.test.ts` 1097 → 1105, com ajustes de redação no `batalha-polida.test.ts`. **Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — validar `npm test` e `npm run build` antes do merge). Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.31 | 10/12/2026 | Redesign do card da luta contínua (Beta 0.7), na branch `feature/card-luta-continua-design`, a partir da main `0156ee5` (luta contínua mergeada + correção do teste do rótulo, GDD 0.6.30), por pedido do Pablo (10/12/2026, patch enviado por ele + pedido para adaptar e melhorar junto com a outra tela, otimizando celular e PC): o card ativo em Caçar (`fightActivePanel`/`fightTimer`, escopo `.fightcard` em `src/style.css`, só tokens do tema) ganha anel de progresso com o relógio e a % dentro (`--p`), foto e nome do monstro com ponto verde pulsante 'ao vivo', próxima luta com barra do ciclo, 6 tiles (Lutas, Vitórias, Ouro, XP, Mana e HP com barrinhas) e drops em chips; o botão de encerrar vira `ghost danger` em largura total (`.fc-stop`); o painel de início (`fightSetupPanel`) ganha a mesma linguagem — foto e nome do monstro, nível/espécie/elemento, recompensa por luta em 2 tiles (Ouro, XP), aviso sem parada em destaque (`warning`) e título `ui.hunt.fight_continuous` (o nome do monstro já aparece no cabeçalho — a chave `ui.hunt.fight_setup_title` fica sem uso); o botão de parar o trabalho usa o mesmo `ghost danger` em largura total, para os dois encerramentos de atividade idle ficarem iguais. Responsivo: no celular (≤560px) anel 180px, relógio 28px e tiles menores; no PC (≥861px) anel 240px e relógio 38px. Sem mudança de mecânica, sem quebra de save, sem arte nova (`LOG_images.txt`/`ART_READY` mantidos, 353/353); nenhuma chave nova de i18n (1166 por idioma, paridade mantida). Testes: 545/545 passando, build OK; o teste do painel de início em `luta-continua-lote3.test.ts` atualizado para o novo título/cabeçalho/tiles. A branch paralela `feature/waifus-novos-nomes` (que usava 0.6.31 localmente) passa a 0.6.32 no rebase dela. |
| 0.6.30 | 09/12/2026 | Luta Contínua — Lotes 0–5 + notas de arena (Beta 0.7), na branch `feature/luta-continua`, a partir da main `7d312fe` (avatar mergeado, GDD 0.6.27), por pedido do Pablo (09/12/2026): (Lote 0) a velocidade 2× sai da arena — o botão some (`data-replay="speed"`), junto com o estado `fastReplay` em `src/main.ts`, o campo `fast` do `Replay` e as chaves `ui.arena.speed1`/`speed2` nos 3 idiomas; a luta manual passa a ser sempre na velocidade normal (1,3 s por passo, 2,6 s no passo da intervenção); ficam Fugir (com confirmação) e Log. (Lote 1) `fight()` em `src/core/combat.ts` é dividido no núcleo puro `resolveFight()` — determinístico (mesma entrada + mesmo `rng` → mesmo resultado), sem notificações, sem transações, sem relógio — e `fight()`, que só aplica os descritores do núcleo na mesma ordem de antes; paridade manual total (ouro, XP, level-up com restore de HP/Mana, drop, afinidade +1 por vitória com teto 5, derrota com 10% do ouro, HP 1 e volta a Verena, stats) e opção `grantAffinity: false` para a luta contínua (decisão D5: a Waifu participa, mas a contínua não dá afinidade). Ainda sem `idleFight`, Clone, IFA de luta ou cooldown de chefe (lotes seguintes). Sem quebra de save (nenhum campo novo no save). i18n: saldo −2 chaves por idioma (1105 → 1103 — só as mortas `ui.arena.speed1`/`speed2`; paridade mantida, `data.*` segue 624). Testes: arquivo novo `src/core/nucleo-luta.test.ts` (paridade, determinismo, pureza, drop, level-up, derrota, afinidade) e ajustes em `batalha-polida.test.ts`/`batalha-ajustes.test.ts`/`fase6.test.ts`. Notas de arena na mesma revisão (sem revisão nova): revanche na vitória, Estatísticas calculadas dos `Frame`s, mini-log fora da tela da luta e cartas lado a lado por turno; i18n 1103 → 1119 chaves por idioma; testes em `arena-notas.test.ts` (novo). Lote 2 na mesma revisão (sem revisão nova): núcleo da luta contínua (`src/core/fightIdle.ts`, `Character.idleFight`, 1 luta por ciclo de 15 min, máx. 24 em 6 h, semente determinística, sem parada em 30% de HP, Waifu sem afinidade) + cooldown global do chefe (12 h, um só relógio, `bossFoughtAt`, botão da Caçar com o tempo restante); i18n 1119 → 1127 chaves por idioma; testes em `luta-continua.test.ts` (novo). Lote 2b na mesma revisão (sem revisão nova): o Clone (`src/core/clone.ts`, `Character.clonePreparing`/`clone`, `IdleJob.owner`): criado na Oficina como fabricação — ouro + materiais da cidade (Verena 300 + 5 flores + 5 cobre; Kaelis 1200 + 5 lótus + 5 mitril; Zarik 3000 + 5 orquídeas + 5 oricalco), sem selos e sem reembolso; só com o jogador sem nenhuma ação em andamento (C4) e com preparo fixo de 2 min em tempo real, com contagem regressiva `02:00` → `00:00` na Oficina (fechar o jogo não cancela; as 6 h contam de quando ficou pronto); 1 clone por vez, sem dispensar (C5); atribuição fixa — o clone sempre faz o TRABALHO e o herói sempre faz a LUTA (C2), então o clone não tem HP/Mana/deck/Waifu; a segunda fila só existe com o Clone ativo; a expiração encerra a fila do clone com o `finishWork()` normal (marcado como do Clone) e a luta do herói continua; a derrota do herói não para o clone e a morte por idade liquida as duas filas. i18n 1127 → 1140 chaves por idioma; testes em `clone.test.ts` (novo). Lote 3 na mesma revisão (sem revisão nova): UI em Caçar (botão de luta contínua por monstro comum, painel de início com duração e aviso sem parada, placar com encerrar manual), IFA de luta e IFA duplo com o Clone (atividade `fight:` + monstro, `ifaFightStatus`, aviso de parada projetada pela média), notificação final única da sequência (`fight.completed`/`stopped`/`exhausted`, ação Caçar; na derrota só a `combat.death`), marcador "Clone" no texto do trabalho do clone e `huntBlock` consciente do Clone; i18n 1140 → 1166 chaves por idioma; testes em `luta-continua-lote3.test.ts` (novo). Lote 4 na mesma revisão (sem revisão nova): calibração por simulação — "herói típico" por faixa (Física, 60/25/15, deck no molde do monstro, Equilibrado, sem Waifu, 500 de ouro), 24 sequências de 6 h por cenário (Nv 10/30/50/70/90 × monstro 10 abaixo, do mesmo nível e 10 acima) pelo `previewFight` real; faixas calibradas em `luta-continua-calibracao.test.ts` (novo): 10 abaixo ~4–5 lutas e quase sempre vence, mesmo nível ~2–3 lutas, 10 acima ~1–2 lutas; orçamento por luta — a Mana permite ~9 lutas no Nv 10 e ~3 no Nv 90, o HP ~3–4 no Nv 10 e ~2 no mesmo nível do Nv 50 em diante (HP é o limitador principal); ouro/XP real por janela de 6 h no mesmo nível é ~4–8% do teto da fórmula (a derrota e a penalidade de 10% comem o resto) — a contínua é conveniência, não farm; **ajuste do custo do Clone** (única constante que mudou): a tabela do Lote 2b (300/1200/3000) só se pagava em 11,7 h / 8,5 h / 5,5 h de renda do trabalho (180/960/3780 ouro em 6 h) — em Verena e Kaelis nunca se pagava em ouro; taxas novas 50/350/1500 (materiais 5+5 inalterados), custo total 100/510/1950, payback ~3,1–3,3 h, metade da vida do clone; testes do Clone atualizados. Sem chave i18n nova (1166 por idioma). **Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — validar antes do merge). Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.29 | 09/12/2026 | Itens finais (Beta 0.7), a partir da main `7d312fe`, por pedido do Pablo (09/12/2026, "Pode começar o lote de 58"): as 58 últimas artes do LOG — 55 itens (512x512, WebP 82), as cidades de Kaelis e Zarik (1600x900) e o emblema da marca (512x512) — geradas a partir das fichas do `LOG_images.txt`, com as artes entregues como referência de estilo (Verena para as cidades; bênçãos e emblemas de rank para os itens). Registro em `src/data/art.ts` (`ART_READY`, 295 → 353 IDs) e `LOG_images.txt` regenerado por `bun scripts/art-log.ts`: 353 espaços, 353 entregues, 0 pendentes — o LOG estava desatualizado e ainda marcava as 195 cartas como pendentes. Retrabalhos para fidelidade à ficha: pacotes comerciais de Verena e Zarik (vieram como baús abertos; refeitos como caixotes fechados), Ébano Vulcânico (veio como tigre; refeito como tora negra com fissuras de brasa) e Escama de Wyvern (veio como balança de gelo; refeita como escama). Sem mudança de mecânica, save, i18n ou curvas. Testes: 424 passando, 6 falhando — os 6 são pré-existentes na main `7d312fe` (`src/core/batalha-polida.test.ts`), confirmados com o clone limpo; `npm run build` OK. **ATENÇÃO — versão 0.6.28 pulada e renumerada:** a branch `feature/luta-continua` usava 0.6.28 quando este lote foi feito; no rebase sobre a main `17c906c` a luta contínua foi renumerada para **0.6.30** (este lote segue 0.6.29). Sem envio ao GitHub nesta sessão — tudo pronto localmente, aguardando o envio para a main. |
| 0.6.22 | 08/12/2026 | Opção 2, Fase 3 — Vantagem elemental e bônus contra espécie (Beta 0.7), na branch `feature/opcao2-fase3-vantagem-elemental`, empilhada sobre a branch da Fase 2 (head remoto `34fa63b`; sem merge — PRs #24, #25 e #26 seguem abertas sem merge, por decisão do Pablo de terminar todas as fases e mergear juntas, em ordem): as 195 cartas ganham o campo opcional `element` (Fogo 10, Água 6, Vento 8, Terra 7, Luz 45, Escuridão 32, Neutro 87 — atribuição por palavras-chave de nome/efeito com revisão manual e 16 exceções explícitas; sem o campo = Neutro). Vantagem elemental no dano direto das cartas: ×1,15 [PROV] quando o elemento da carta vence o do monstro, ×0,85 quando perde (círculo Fogo > Vento > Terra > Água > Fogo; Luz ↔ Escuridão mútua; Neutro sem vantagem); a conta é em por cento (×115/100) para o dano inteiro ser exato em ponto flutuante. DoTs e a intervenção da Waifu não seguem a vantagem (mesmo critério da postura na Fase 2). O parser (`effects.ts`) passa a reconhecer o bônus "+X% de dano contra <espécie>" (novo `when: 'foeSpecies'` com `species`/`boss`): 6 cartas ganham o bônus no texto (valores do catálogo v1.2) — Lança Sagrada +25% contra Mortos-Vivos e Demônios; Presa do Dragão +30% contra Dragões; Quebra-Armadura +25% contra Constructos; Investida do Leão +25% contra Feras e Harpias; Bola de Fogo +20% contra Planta; Julgamento da Deusa +25% contra Monstros Míticos e Chefes — e o bônus só vale quando a espécie (ou o chefe) confere. Correção de premissa registrada: nenhuma das 195 cartas tinha bônus "contra X" no texto antes desta fase — os bônus do catálogo v1.2 eram de outro conjunto de cartas (459, rejeitado); o parser foi implementado e o bônus foi acrescentado a 6 cartas existentes. O elemento da carta é exibido no deck/arena ao lado do tipo ("Ataque · Fogo"). Sem quebra de save (só dados de cartas; nenhum campo novo no save). Sem mudança em curvas de HP/Mana, deck, cartas (só elemento + 6 textos), ouro/XP ou trabalho. i18n: nenhuma chave nova (1074 por idioma, paridade mantida — os 6 textos de efeito mudaram nos 3 idiomas, números idênticos). Calibragem (script temporário, 200 lutas por faixa/classe, mesmo herói sintético antes/depois): maior variação −11,5 p.p. (Física nv73 vs Cão Infernal, 72% → 60,5% — cartas de Vento fracas contra Fogo); demais variações entre −3,5 e +4,0 p.p.; nenhuma catastrófica — valores [PROV] mantidos, calibração por simulação fica para ajuste posterior. Testes: 378 passando (360 + 18 novos em `src/core/vantagem-elemental.test.ts`); `npm run build` OK. Sem arte nova (`LOG_images.txt` sem alteração). |
| 0.6.21 | 08/12/2026 | Opção 2, Fase 2 — Preparação de batalha (Beta 0.7), na branch `feature/opcao2-fase2-preparacao`, empilhada sobre a branch da Fase 1 (head remoto `2f7d404`, já com os 6 retratos; sem merge — PR #24 e PR #25 seguem abertas sem merge, por decisão do Pablo de terminar todas as fases e mergear juntas, em ordem): postura de batalha (Cauteloso/Equilibrado/Ambicioso, mesmas 3 do trabalho) aplicada ao dano direto do jogador — Cauteloso causa 10% menos e recebe 15% menos dano, Ambicioso causa 15% mais e recebe 15% mais [PROV]; escolha persiste no save e é feita na tela de Caçar antes da luta. Reconhecimento do monstro na tela de Caçar: fraqueza elemental (círculo Fogo > Vento > Terra > Água > Fogo; Luz ↔ Escuridão; Neutro sem fraqueza) e tendência do deck (amostra determinística do deck procedural do monstro — físico/mágico/equilibrado). 3 presets de deck no menu Deck (salvar o deck atual e carregar; validação 1–20 cartas, até 5 cópias, liberadas para o nível). Sem quebra de save (campos `battlePosture`/`deckPresets` opcionais; saves antigos = Equilibrado e sem presets). Sem mudança em curvas de HP/Mana, deck, cartas, ouro/XP ou trabalho. i18n: 22 chaves novas nos 3 idiomas (1052 → 1074, paridade mantida — 7 `ui.hunt.posture_*`, 6 `ui.hunt.scout_*`, 7 `ui.deck.preset_*`, 2 `core.error.preset_*`; "Cauteloso"/"Equilibrado"/"Ambicioso", "equilibrado" e "{count} cartas" idênticos em ES). Testes: 360 passando (345 + 15 novos em `src/core/preparacao.test.ts`); `npm run build` OK. Sem arte nova (`LOG_images.txt` sem alteração). |
* Jogo PWA atualizado automaticamente jogado direto do navegador ou instalável.  
* Rodar bem e otimizado em PC, Navegador, Smartphones, navegador ou PWA e no futuro Steam\!  
* Prepare o jogo para se multi-língua\! Mas agora vamos fazer só o PT BR, porém já com a base para traduções.  
* Arquivo LOG\_images.txt: Junto ao projeto crie um arquivo para tratar de todas as imagens .webP do jogo. A idéia é que você ao criar o layout deixe os espaços das imagens, pode por um fundo branco ou preto mesmo com a identificação da imagem e no arquivo você deve identificar ela e criar toda a especificação de sua criação para o ChatGPT gerar ela e depois eu enviar a você os pacotes com as imagens criadas. Todas as imagens vão ser criadas no estilo anime seguindo o estilo de animes como: Mushoku Tensei: Jobless Reincarnation ou Tsukimichi: Moonlit Fantasy. Então a idéia é simples, você cria toda a especificação e identifica ela, eu passo ao ChatGPT e ele a faz para você depois adicionar no local certo dela.  
* Lacunas: É claro que eu não vou conseguir pensar em tudo e vão ter sim muitas lacunas a serem preenchidas. Nesse caso por meios de sua sugestão, elas serão preenchidas por você, e caso tenha alguma dúvida ou queira entender melhor minha visão, você monta o questionário e me envia para eu responder.

## **Regra de Documentação (Atualização 0.3)**

* O desenvolvedor traz os updates, melhorias e mudanças; a Lume atualiza este GDD e registra no `log_de_desenvolvimento_brave_isekai_rpg.md`.
* Toda mudança sobe o número da revisão e ganha uma linha no Histórico de Revisões.
* Valores que o GDD não define entram como **Provisório** até aprovação do desenvolvedor.

## **Diretriz de Imagens (Atualização 0.3, regra permanente)**

As imagens são muito importantes para o jogo. Todo elemento novo que possa ter imagem deve:

1. Ganhar um espaço reservado na interface (`src/data/art-slots.ts`).
2. Ganhar uma ficha com prompt completo para a IA geradora (`scripts/art-specs-*.txt`).
3. Entrar no `LOG_images.txt`, regerado com `bun scripts/art-log.ts`.

Arte entregue: salvar em `public/art/<ID>.webp` e registrar o ID em `src/data/art.ts`. Situação em 09/12/2026: **353 espaços, 353 entregues e 0 pendentes** (GDD 0.6.29 — LOG de imagens completo).

# O Bônus da Deusa

São 3 possíveis a escolha do jogador.

1. A Riqueza: Drops de monstros tem \+15% de chance, Missões da Guilda pagam 12% a mais em ouro.  
2. O Poder Divino: O jogador recebe \+15% de dano real contra qualquer monstro em batalhas, e **\+5% adicionais contra chefes (total de 20% contra chefes)**.  
3. O Trabalhador: Coletas Idle dropam \+15% de itens ao serem coletados. O jogador recebe \+10% de defesa em batalhas contra NPCs. \+12% de Ouro ao vender qualquer item na cidade.

# Menu Barra Superior

* Notificações  
* Carteira  
* Ajustes

O tema é escolhido na criação de personagem e em Ajustes — não há controle de tema na barra superior (o botão sol/lua saiu na revisão 0.6.14). Os 3 temas atuais são os temas iniciais gratuitos; novos temas serão desbloqueados por nível no futuro, como os avatares desbloquearão, e escolhidos no menu de personalização do perfil do herói.

# Carteira

A moeda universal usada no jogo é o **Ouro** (valores sempre inteiros). Seu saldo fica visível constantemente na Barra Superior e, ao clicar no ícone, exibe o extrato das últimas transações e o patrimônio acumulado do personagem.

* **Ouro Inicial:** Todo novo personagem inicia no Nível 0 com **50 de Ouro** na carteira, valor suficiente para custear suas primeiras refeições na Taverna de Verena.  
* **Formatação na Interface:** Na Barra Superior, valores altos são abreviados para não quebrar o layout mobile (ex.: `1.500` até `9.999`; acima disso, `12,4k` ou `1,2M`). Ao abrir o painel da Carteira, o valor exato é exibido por completo.  
* **Moeda Secundária (Apenas na Guilda):** Contratos de Rank D ou superior também concedem **Selos da Guilda**, exibidos como saldo secundário dentro da carteira para troca exclusiva por pergaminhos de *Efeitos Ativos* no balcão da Guilda.

## **Fluxo Econômico (Entradas, Saídas e Bônus)**

| Direção | Origem / Destino | Regra e Modificadores Aplicados |
| :---- | :---- | :---- |
| **Entrada (+)** | **Caçar (Drops de Combate)** | Monstros derrotados deixam Ouro direto de acordo com seu nível. |
| **Entrada (+)** | **Guilda (Contratos)** | Pagamento fixo por missão concluída. Recebe **\+12% de Ouro** se o jogador possuir o Bônus da Deusa **A Riqueza**. |
| **Entrada (+)** | **Mercado da Cidade (Vendas)** | Venda de *Coletáveis*, *Drops* e *Fabricados* do Inventário. Recebe **\+12% de Ouro** se o jogador possuir o Bônus da Deusa **O Trabalhador**. |
| **Saída (-)** | **Taverna e Hospedaria** | Compra de refeições (recuperação parcial) ou pernoite (100% HP e Mana). Recebe **5% de desconto** nos ranks E, D e C e **10%** a partir do Rank B. |
| **Saída (-)** | **Oficina / Fabricação** | Taxa de preparo e compra de insumos básicos (frascos, temperos) para criar itens *Fabricados*. |
| **Saída (-)** | **Serviços e Viagens** | Taxa de atualização manual do Mural da Guilda e transporte de caravana entre **Verena**, **Kaelis** e **Zarik**. |

## **Regras de Penalidade e Herança (Linhagem)**

* **Penalidade por Derrota em Combate:** Ao morrer em uma caçada e renascer no Templo da Deusa em Verena, o personagem perde **10% do Ouro** que carregava na carteira (arredondado para baixo). Se tiver menos de `10 Ouro`, não perde nada.  
* **Herança por Velhice (90 ou 120 Anos):** Quando o personagem morre de velhice e o jogador cria um sucessor da linhagem (ex.: *"Filho de \[Nome\]"*), **25% do Ouro** final da carteira é transferido automaticamente como herança inicial do novo personagem (somado aos `50 Ouro` base).

## **Extrato Recente**

Para evitar crescimento desnecessário do *save* local ao longo de meses, a Carteira armazena apenas as **20 últimas movimentações** usando chaves de tradução dinâmicas

# Indicador Flutuante de Atividade (IFA)

*Novo na revisão 0.4 · implementado na Beta 0.6.4.*

## **Objetivo**

Elemento persistente da interface que informa qual atividade Idle está em andamento, mantendo a sensação de continuidade enquanto o jogador navega por outras telas.

## **Exibição**

* Flutuante, fixo em relação à janela (não acompanha a rolagem) e visível sobre todas as telas.
* Só existe quando há atividade Idle em andamento. Sem atividade, o elemento é removido por completo e não reserva espaço.
* Não bloqueia a interface: ocupa apenas o próprio balão. No celular fica acima da barra de navegação e respeita as áreas seguras (recortes e barras do aparelho).
* Janelas (Carteira, Notificações, Ajustes, combate) ficam por cima dele.

## **Conteúdo**

**Balão:** ícone da atividade com animação própria, nome curto com pontos animados, **tempo restante** e uma **barra de progresso** fina. Quando a Mana não dura até o fim do tempo escolhido, o balão ganha borda vermelha, um sinal "!" e o texto "Mana acabando".

**Painel de detalhes (Revisão 0.5):** abre ao tocar no balão e mostra profissão e cidade, tempo decorrido e restante, ciclo atual (ex.: "2 de 8"), itens coletados, XP, Mana e HP previstos, os **mini eventos já ocorridos** (negativos em vermelho, positivos em verde, com o efeito de cada um) e o aviso de Mana com o horário aproximado da parada. Termina com o botão **Abrir Trabalho**. Fecha ao tocar de novo no balão, fora dele ou com Esc.

* Os números do painel são os mesmos do relatório final (o trabalho usa sorteios fixos). Os mini eventos entram a cada ciclo de 15 min concluído.
* **Regra anti-manipulação:** o IFA só mostra o que **já aconteceu**. Nada do que ainda vai acontecer pode aparecer na interface (nem indiretamente), para o jogador não cancelar e recomeçar até obter eventos favoráveis. Por isso o aviso de Mana usa apenas a Mana atual e o custo fixo por ciclo, sem simular eventos futuros: ele pode não avisar de uma exaustão causada por um evento que ainda vai ocorrer. Encerrar o trabalho mantém os ciclos concluídos, então cancelar não desfaz eventos já ocorridos.
* **Avisos:** a cada mini evento novo aparece o aviso rápido e a notificação com o nome e o efeito (ex.: "Desmoronamento Leve: -7% HP, -8 Mana"), em qualquer tela (revisão 0.5.2; antes o aviso rápido não aparecia na tela de Trabalho).

| Atividade | Texto | Ícone / animação |
| :---- | :---- | :---- |
| Trabalho: Flores | Coletando Ervas... | Folha, balança |
| Trabalho: Minérios | Minerando... | Picareta, golpeia |
| Trabalho: Agricultura | Colhendo... | Trigo, balança |
| Trabalho: Lenhador | Cortando Madeira... | Machado, golpeia |
| Trabalho: Algodão | Colhendo Algodão... | Algodão, sobe e desce |

**Provisório:** os textos e ícones acima. *Caça Repetitiva* e *Produção Automática* foram citados como exemplos, mas **ainda não existem no jogo** (hoje a única atividade Idle é o Trabalho); quando existirem, ganham ícone e texto próprios aqui.

## **Animações**

* Entrada com fade-in e pequeno deslocamento; saída curta (0,25 s) ao terminar a atividade.
* Troca entre atividades com transição suave.
* Apenas `opacity` e `transform`, para ficar leve. Quem desativa animações no aparelho vê o indicador sem movimento.

## **Interação**

* Tocar no balão abre ou fecha o painel de detalhes; o botão **Abrir Trabalho** do painel leva à tela da atividade. (Na revisão 0.4 o toque no balão levava direto à tela.)
* Não inicia, interrompe nem cancela nada: isso continua nas telas de gerenciamento.

## **Integração**

* O IFA não guarda estado próprio: é calculado a partir da atividade real do personagem (`idle`) a cada mudança.
* Aparece ao iniciar o trabalho e some ao concluir, encerrar manualmente ou por falta de Mana; também some ao morrer de velhice e reaparece ao carregar um save ou importar backup com trabalho em andamento.
* Atualiza sem recarregar a página.
* **Pendente:** com mais de uma atividade Idle simultânea (hoje não existe), definir como o balão mostra várias.

# Funções e Menus

* Personagem  
* Deck  
* Inventário  
* Cidade  
* Caçar  
* Trabalhar  
* Guilda

# Personagem

Ficha do personagem completa, atributos, informações e estatísticas.

Nota: o Avatar é escolhido em uma galeria do próprio jogo. Sexo (Masculino, Feminino e Outros). Idade inicial 18 anos, a cada semana o personagem faz aniversário somando \+1 em aniversário. Personagens que não possuem o nível máximo podem viver até 90 anos, depois morrem de velhice e precisam ser refeitas (recriadas) e somem do jogo salvo, podem ganhar o título exemplo: Filho de “Nome”. Personagens que chegam ao nível máximo podem viver até 120 anos.

**Atualização 0.5.4 — Novas opções de avatar (07/12/2026):** os 3 avatares originais (M01/F01/N01) continuam como estão e seguem sendo as opções da criação de personagem. Somam 6 novas opções, entregues em `public/art/` (768x1024, WebP, qualidade 80%) e registradas em `src/data/art.ts` (`ART_READY`) e `src/data/art-slots.ts`: M02/F02/N02 são remakes dos originais no estilo isekai jovem adotado (adulto jovem, luminoso, inspirado em Mushoku Tensei, sem barba e sem cicatrizes, olhos expressivos); M03/F03/N03 são avatares de personagens negros no mesmo estilo e tema (M03: cabelo preto crespo curto, capa verde; F03: cabelo preto cacheado em rabo de cavalo com fita vermelha; N03: cabelo lilás-prateado cacheado com tranças, manto roxo com acessórios rúnicos). A M02 é o remake jovem do aventureiro, refeito do zero na interpretação da Lume: cabelo castanho escuro mais longo e despenteado pelo vento, olhos âmbar, sorriso leve e confiante, capa verde-floresta sobre túnica creme, gargantilha de couro com pequena pedra verde, rosto liso sem barba. As 6 novas opções existem para a futura função de troca de avatar, a ser adicionada pela Lume — para incluí-las, a Lume deve ler estes documentos (GDD, CHANGELOG, GDD_GAPS.md, LOG_images.txt e o log de desenvolvimento): os arquivos estão em `public/art/` e os IDs em `ART_READY` e `art-slots.ts`. M02/F02/N02 **não** aparecem na criação de personagem (só na futura troca de avatar); M03/F03/N03 passaram a ser opções iniciais na criação na revisão 0.6.9 (decisão do Pablo, inclusão) — ver abaixo. Nota: as runas dos mantos N01/N02/N03 parecem letras, mas são os acessórios rúnicos decorativos exigidos pela ficha — não é texto.

**Atualização 0.6.9 — Avatares negros na criação de personagem (07/12/2026):** por decisão do Pablo (inclusão), os avatares negros M03/F03/N03 passam a ser opções iniciais na criação de personagem, junto com os 3 originais M01/F01/N01 — a tela inicial passa a mostrar 6 avatares (`avatar_01`/`avatar_02`/`avatar_03` + `avatar_07`/`avatar_08`/`avatar_09`, grade de 3 colunas x 2 linhas, sem mudança de CSS). Os IDs `avatar_07`/`avatar_08`/`avatar_09` são os mesmos já definidos no branch preparado `art/avatar-pacotes-nivel` (troca de avatar por nível, ainda não mergeado): quando esse branch for mergeado, será preciso reconciliar `src/ui/views.ts` (lista de criação) e as chaves `ui.avatar.avatar_07/08/09` com o que ele já traz. M02/F02/N02 (remakes jovens) continuam fora da criação — seguem só para a futura troca de avatar. Nenhuma arte nova: os 3 arquivos já estavam entregues em `public/art/` e registrados em `ART_READY` desde a revisão 0.5.4; `LOG_images.txt` não muda.

Nota 2: Nível máximo é 100. **Curva de XP (Beta 0.7, revisão 0.6.17):** XP para o próximo nível = 100 + nível² × 10 + nível × 60. Total do nível 0 ao 100: 3.590.500 XP. XP de luta: 35 + nível × 15 por monstro comum do próprio nível (×4 contra chefes); trabalho rende 15/45/110 XP por ciclo de 15 min (Verena/Kaelis/Zarik). Simulação: 20 lutas/dia contra monstros do próprio nível levam ao nível 100 em ~178 dias (~6 meses, meio da meta de 4–8 meses); 10 lutas/dia + 6 h de trabalho diárias levam ~306 dias (~10 meses). Nos dois ritmos o herói alcança o nível 100 antes dos 504 dias de vida (18 a 90 anos). Chefes, contratos e o Talismã do Saber aceleram a progressão além desses ritmos.

Exemplo:

(AVATAR) \<Sexo\> Nome (Idade) \- Título  
Classe \- Nível

* As classes disponíveis são: Mágica, Física, Abençoada e Renegada  
* Classe Mágica possui um deck voltado a magia, ataque e defesa. Recebe mais mana ao passar de nível, possuem cartas de defesa mais fracas, porém cartas mágicas do tipo ataque poderosas, algumas custam muita mana.  
* Classe Física são o oposto da Mágica.  
* Classe Abençoada é a classe que possui cura e bênçãos que fortalecem o personagem ao longo da batalha. É uma classe equilibrada e com diversas cartas para suporte.  
* Classe Renegada é o oposto da abençoada com muitas cartas de maldições, sangramento e envenenamento.

HP

* O HP cresce conforme se avança de nível e seu aumento é de acordo com a classe escolhida. O HP máximo possível é 10.000 pontos.

Mana

* A Mana cresce conforme se avança de nível e seu aumento é de acordo com a classe escolhida. A máxima possível é 10.000 pontos.

XP

* Mostra o XP para mudança de nível.

# Efeitos Ativos

* Mostra todos os bônus ativos e seu tempos de término: Exemplo: \+3% ATK, \+2% de XP de Nível

# Atributos

Poder:  
Configura o dano das cartas do tipo ataque (físico ou mágico).  
Configura o tamanho do dano crítico. Segue lógica de x10. Ou seja, se eu tenho 6 pontos de poder, são \+60 pontos de dano as cartas do tipo ataque e \+6% de dano crítico.

Resistência:  
Configura a defesa das cartas do tipo defesa (física ou mágica)  
Configura o tamanho da defesa para dano crítico.  
Segue a lógica x10. Ou seja, se eu tenho 6 pontos de Resistência, são \+60 pontos de defesa nas cartas do tipo defesa e \+ 6% de defesa para ataques críticos.

Sorte:  
Configura a chance de se conseguir um ataque crítico. Segue a lógica x10. Ou seja, se eu tenho 6 pontos de Sorte, tenho \+6% de causar um dano crítico usando cartas do tipo ataque.  
Configura a chance de receber drops melhores ao derrotar um oponente.  
Configura a chance de fugir com sucesso de uma luta — hoje só pela carta Fumaça de Fuga: com menos de 30% de HP, a chance de fugir é de 30% + Sorte × 0,9, com teto de 90% (com 100 de Sorte, 90%). Não existe fuga geral pela Sorte.

Nota: Os atributos podem ser treinados até 100 pontos. Se recebe \+1 ponto a cada novo nível. Em um novo personagem ele recebe no nível 0 \+10 pontos para uma distribuição inicial. Você só pode adicionar até \+10 pontos a mais que o seu nível em um atributo. Exemplo: meu nível é 5, então eu posso adicionar até \+15 de poder, não podendo passar disso e tendo o \+100 como teto máximo.

> **Atualização 0.3 — Ficha e progressão**
>
> * Subir de nível **restaura HP e Mana**.
> * Idade: +1 ano por **semana real** desde a criação do personagem.
> * A ficha mostra o tempo de vida e as estatísticas do personagem (contadas desde a Beta 0.6).
> * Morte por velhice aos 90 anos (120 no nível 100): o personagem é removido e vai para o **Livro dos Heróis**.
> * Sucessor (linhagem **opcional**, **Provisório**): título "Filho/Filha/Cria de Nome" conforme o sexo; começa com 50 Ouro + 25% da carteira do antecessor.
>
> | Classe | HP nível 0 → 100 | Mana nível 0 → 100 |
> | :---- | :---: | :---: |
> | Mágica | 900 → 3.500 | 600 → 10.000 |
> | Física | 1.200 → 10.000 | 300 → 3.500 |
> | Abençoada | 1.000 → 7.500 | 500 → 7.500 |
> | Renegada | 1.000 → 7.000 | 500 → 7.000 |
>
> Os valores de nível 0 são **Provisórios**. O crescimento é linear entre os dois pontos.

# Deck de Batalha

**Tamanho do Deck:** De **1 a 20 cartas** (sem exigência de quantidade mínima para fechar o deck, mantendo o limite máximo de **5 cópias** por carta).  
**Trava de Segurança (0 Cartas):** Para evitar erro de carta indefinida (`undefined`) no sorteio do turno caso o jogador deixe o deck completamente vazio, o sistema aplica essa proteção:

* **Bloqueio preventivo na UI:** O botão **Caçar** exige pelo menos **1 carta equipada** no deck para iniciar a luta.

O deck tem a função de trazer uma tomada de decisões por parte de quem joga. O jogador pode ter até 20 cartas em seu arsenal de batalha e ele pode montar essas cartas com base em seu nível\! Sim. Todas as cartas ficam liberadas e a mostra para o jogador, porém entre as 60 cartas visíveis, a escolha depende de seu nível. Lembrando que cada carta tem um consumo de mana específico que vária de 0 a 1.000 pontos pelo seu uso\!  
O jogador pode colocar até 5 cartas repetidas em seu deck.

Tipos de Cartas  
Cada classe possui disponível 60 cartas para montar seu deck, porém diversas cartas são idênticas mesmo com classes diferentes, essas cartas são do tipo Básica. São elas:

## **Cartas do Tipo Básica (15 Cartas)**

Comum a todas as classes.

| NÚMERO | ID | CARTA | NÍVEL | MANA | EFEITO E ESCALA |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 01 | basic\_01\_strike  | Golpe Básico  | 0 | 0 | Causa `35 + (Poder × 10)` de dano físico simples.  |
| 02 | basic\_02\_guard  | Postura de Guarda  | 0 | 0 | Concede `45 + (Resistência × 10)` de defesa física simples no turno.  |
| 03 | basic\_03\_aura  | Aura Protetora  | 0 | 15 | Cria uma barreira simples que absorve `60 + (Resistência × 10)` de dano mágico no turno.  |
| 04 | basic\_04\_heal\_pot  | Poção de Cura  | 0 | 20 | Restaura `120 + 6% do HP Máximo` imediatamente.  |
| 05 | basic\_05\_mana\_pot  | Poção de Mana  | 2 | 0 | Restaura `80 + 6% da Mana Máxima` imediatamente *(máximo de 2 usos por batalha)*.  |
| 06 | basic\_06\_bandage  | Bandagem Simples  | 8 | 30 | Restaura `90 + 4% do HP Máximo` e remove **1 efeito negativo simples** (Sangramento ou Veneno leve).  |
| 07 | basic\_07\_adrenaline  | Adrenalina  | 5 | 35 | Aumenta seu **Poder** efetivo em **\+15%** por 2 turnos.  |
| 08 | basic\_08\_iron\_skin  | Pele Endurecida  | 7 | 35 | Aumenta sua **Resistência** efetiva em **\+15%** por 2 turnos.  |
| 09 | basic\_09\_luck\_charm  | Bênção da Fortuna  | 10 | 30 | Concede **\+12 pontos de Sorte** temporários por 2 turnos (aumenta crítico, fuga e chance de drop).  |
| 10 | basic\_10\_armor\_break  | Quebra-Guarda  | 6 | 30 | Maldição simples que reduz a **Resistência** (defesa) do alvo em **15%** por 2 turnos.  |
| 11 | basic\_11\_weakness  | Fraqueza  | 9 | 35 | Maldição simples que reduz o **Poder** (ataque) do alvo em **15%** por 2 turnos.  |
| 12 | basic\_12\_jinx  | Azar  | 14 | 45 | Maldição simples que reduz a **Sorte** e precisão do alvo em **15%** por 2 turnos (diminui críticos inimigos).  |
| 13 | basic\_13\_trap  | Armadilha Simples  | 12 | 40 | Prepara uma armadilha: quando o inimigo atacar, sofre `100 + (Poder × 10)` de dano e perde **10%** de ataque no turno.  |
| 14 | basic\_14\_ambush  | Emboscada  | 15 | 55 | Causa `130 + (Poder × 10)` de dano. Se usada no **1º turno** da luta, ganha **\+35% de chance de crítico** e compra **1 carta**.  |
| 15 | basic\_15\_smoke\_bomb  | Fumaça de Fuga  | 18 | 50 | Concede **\+30% de chance extra de fugir** neste turno (soma com a *Sorte*, até o teto de 90%) e reduz o dano sofrido em **20%** se a fuga falhar.  |

## **1\. Classe Mágica (45 Cartas)**

## **Cartas de Ataque Mágico (30 Cartas)**

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 01 | mage\_01\_spark | Faísca Arcana | 0 | 20 | Causa 75 \+ (Poder × 10\) de dano mágico rápido. |
| 02 | mage\_02\_water\_bullet | Projétil de Água | 3 | 35 | Causa 105 \+ (Poder × 10\) de dano mágico concentrado. |
| 03 | mage\_03\_wind\_blade | Lâmina de Vento | 6 | 50 | Causa 130 \+ (Poder × 10\) de dano mágico com \+15% de chance de crítico. |
| 04 | mage\_04\_earth\_spike | Estaca de Pedra | 10 | 70 | Causa 175 \+ (Poder × 10\) de dano mágico e ignora 15% da defesa do alvo. |
| 05 | mage\_05\_fireball | Bola de Fogo | 14 | 95 | Causa 220 \+ (Poder × 10\) de dano mágico e aplica *Queimadura* (40 de dano/turno por 2 turnos). |
| 06 | mage\_06\_ice\_lance | Lança de Gelo | 18 | 115 | Causa 260 \+ (Poder × 10\) de dano mágico e reduz o Poder do alvo em 10% por 1 turno. |

**Elementalista (Níveis 21 a 45\)**

**Conjurações intermediárias com combos elementais, múltiplos acertos e quebra de guarda.**

| \# | ID (i18n) | Carta | Nível | Mana | Efeito e Escala |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **07** | mage\_07\_mana\_bolt | **Seta de Mana Pura** | **22** | **140** | **Causa** 310 \+ (Poder × 10\) **de dano mágico neutro (ignora resistências elementais).** |
| **08** | mage\_08\_lightning\_arc | **Arco Voltaico** | **26** | **165** | **Causa** 350 \+ (Poder × 10\) **de dano mágico com \+20% de chance de crítico.** |
| **09** | mage\_09\_flame\_wave | **Onda Flamejante** | **30** | **195** | **Causa** 410 \+ (Poder × 10\) **de dano mágico e aplica *Queimadura* (**85 **de dano/turno por 2 turnos).** |
| **10** | mage\_10\_frost\_nova | **Nova Gélida** | **34** | **220** | **Causa** 440 \+ (Poder × 10\) **de dano mágico e reduz a Resistência do alvo em 15% por 2 turnos.** |
| **11** | mage\_11\_arcane\_missile | **Rajada Arcana** | **38** | **250** | **Dispara 3 projéteis de** 165 \+ (Poder × 4\) **de dano mágico cada (rola crítico individualmente).** |
| **12** | mage\_12\_gale\_cutter | **Vendaval Cortante** | **42** | **280** | **Causa** 560 \+ (Poder × 10\) **de dano mágico; causa \+25% de dano se o alvo não tiver barreira ativa.** |
| **13** | mage\_13\_magma\_burst | **Erupção de Magma** | **45** | **320** | **Causa** 640 \+ (Poder × 10\) **de dano mágico e destrói até** 300 **pontos de escudo/barreira do alvo.** |

## **Arquimago (Níveis 46 a 75\)**

Magias de alto impacto voltadas para chefes, penetração mágica e controle de campo.

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 14 | mage\_14\_thunder\_strike | Relâmpago Celeste | 50 | 360 | Causa 720 \+ (Poder × 10\) de dano mágico com chance igual a Sorte × 0,35% de atordoar por 1 turno. |
| 15 | mage\_15\_void\_piercer | Perfuração do Vazio | 54 | 400 | Causa 790 \+ (Poder × 10\) de dano mágico e ignora 35% da defesa mágica do alvo. |
| 16 | mage\_16\_blizzard | Nevasca Absoluta | 58 | 440 | Causa 860 \+ (Poder × 10\) de dano mágico e reduz o Poder e a Resistência do alvo em 15% por 2 turnos. |
| 17 | mage\_17\_mana\_overload | Sobrecarga Etérea | 62 | 480 | Causa 950 \+ (Poder × 10\) de dano mágico, mas reduz sua própria Resistência em 15% por 1 turno. |
| 18 | mage\_18\_inferno\_pillar | Pilar Infernal | 66 | 520 | Causa 1.040 \+ (Poder × 10\) de dano mágico e aplica *Queimadura Intensa* (180 de dano/turno por 2 turnos). |
| 19 | mage\_19\_gravity\_crush | Esmagamento Gravitacional | 70 | 560 | Causa 1.120 \+ (Poder × 10\) de dano mágico mais 8% do HP atual do alvo (teto de 800 contra chefes). |
| 20 | mage\_20\_chain\_storm | Tempestade em Cadeia | 73 | 600 | Causa 1.200 \+ (Poder × 10\) de dano mágico; se causar crítico, recupera 150 de Mana. |
| 21 | mage\_21\_soul\_lance | Lança Espiritual | 75 | 640 | Causa 1.280 \+ (Poder × 10\) de dano mágico puro (ignora 50% da defesa mágica). |

## **Sábio Arcano e Cataclismo (Níveis 76 a 100\)**

Magias supremas de fim de jogo que consomem grandes reservas da barra de 10.000 de Mana para explosões massivas.

| \# | ID (i18n) | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 22 | mage\_22\_crimson\_comet | Cometa Carmesim | 78 | 690 | Causa 1.420 \+ (Poder × 10\) de dano mágico com \+25% de dano crítico adicional. |
| 23 | mage\_23\_absolute\_zero | Zero Absoluto | 81 | 740 | Causa 1.520 \+ (Poder × 10\) de dano mágico e reduz o dano do próximo ataque inimigo em 30%. |
| 24 | mage\_24\_starfall | Chuva Estelar | 85 | 790 | Invoca 4 meteoros de 410 \+ (Poder × 3\) de dano mágico cada. |
| 25 | mage\_25\_dimensional\_rift | Fenda Dimensional | 88 | 840 | Causa 1.780 \+ (Poder × 10\) de dano mágico e remove 1 buff ativo do inimigo. |
| 26 | mage\_26\_phoenix\_flare | Chama da Fênix | 91 | 890 | Causa 1.920 \+ (Poder × 10\) de dano mágico e restaura 10% do HP Máximo do conjurador. |
| 27 | mage\_27\_disintegrate | Desintegração Arcana | 94 | 930 | Causa 2.100 \+ (Poder × 10\) de dano mágico; causa \+40% de dano se o alvo estiver abaixo de 35% de HP. |
| 28 | mage\_28\_supernova | Supernova | 97 | 960 | Causa 2.350 \+ (Poder × 10\) de dano mágico explosivo e aplica *Queimadura* (300 de dano/turno por 2 turnos). |
| 29 | mage\_29\_abyssal\_singularity | Singularidade Abissal | 99 | 985 | Causa 2.550 \+ (Poder × 10\) de dano mágico que ignora 60% de toda defesa e barreira. |
| 30 | mage\_30\_apocalypse\_nova | Cataclismo Supremo | 100 | 1.000 | Magia de rank máximo: causa 3.000 \+ (Poder × 10\) de dano mágico absoluto com \+30% de chance de crítico. |

## **Cartas de Defesa Mágica (15 Cartas)**

Para manter o equilíbrio do GDD, o bloqueio bruto das barreiras arcanas chega no máximo a `1.000 + (Resistência × 10)` no Nível 100 — bem abaixo do ataque máximo da classe, exigindo que o jogador combine proteção com controle ofensivo ou Poções de Cura do deck básico.

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 31 | mage\_31\_mana\_veil | Véu de Mana | 0 | 25 | Absorve até 55 \+ (Resistência × 10\) de dano recebido no turno. |
| 32 | mage\_32\_frost\_armor | Armadura Gélida | 8 | 45 | Concede 80 \+ (Resistência × 10\) de defesa e reduz o Poder do atacante em 10% se atingir você. |
| 33 | mage\_33\_mirror\_image | Imagem Espelhada | 15 | 70 | Concede 15% \+ (Sorte × 0,4%) de esquiva no turno; se falhar, bloqueia 95 \+ (Resistência × 10\). |
| 34 | mage\_34\_flame\_cloak | Manto Flamejante | 22 | 95 | Absorve 130 \+ (Resistência × 10\) de dano e devolve 60 \+ (Poder × 3\) de dano mágico ao atacante. |
| 35 | mage\_35\_arcane\_ward | Proteção Arcana | 28 | 125 | Absorve até 190 \+ (Resistência × 10\) de dano mágico (ou 50% desse valor contra ataques físicos). |
| 36 | mage\_36\_mana\_shield | Escudo Etéreo | 35 | 150 | Por 2 turnos, converte até 260 \+ (Resistência × 10\) de dano recebido em perda de Mana (1 Mana por 1,5 de dano). |
| 37 | mage\_37\_wind\_barrier | Barreira de Vento | 42 | 185 | Bloqueia 240 \+ (Resistência × 10\) de dano e aumenta a chance de fuga neste turno em \+20%. |
| 38 | mage\_38\_crystal\_wall | Parede de Cristal | 49 | 225 | Concede 310 \+ (Resistência × 10\) de defesa no turno e reflete 25% do dano mágico bloqueado. |
| 39 | mage\_39\_phase\_shift | Salto Dimensional | 56 | 270 | Concede 25% \+ (Sorte × 0,4%) de anular totalmente o próximo ataque; se atingir, reduz 330 \+ (Resistência × 10\). |
| 40 | mage\_40\_elemental\_aegis | Égide Elemental | 64 | 320 | Bloqueia 420 \+ (Resistência × 10\) de dano e concede imunidade a *Queimadura* e *Congelamento* por 2 turnos. |
| 41 | mage\_41\_spell\_absorber | Absorvedor de Feitiços | 72 | 370 | Bloqueia 480 \+ (Resistência × 10\) de dano e converte 40% do valor bloqueado em Mana recuperada. |
| 42 | mage\_42\_runic\_fortress | Fortaleza Rúnica | 79 | 430 | Concede 560 \+ (Resistência × 10\) de defesa por 2 turnos, mas reduz seu Poder em 10% enquanto ativa. |
| 43 | mage\_43\_void\_sanctuary | Santuário do Vazio | 86 | 500 | Bloqueia 680 \+ (Resistência × 10\) de dano e purifica 1 efeito negativo ativo no conjurador. |
| 44 | mage\_44\_astral\_shell | Casulo Astral | 93 | 580 | Bloqueia 820 \+ (Resistência × 10\) de dano no turno e reduz dano crítico recebido em \+25% adicionais. |
| 45 | mage\_45\_archmage\_bastion | Bastião do Arquimago | 100 | 680 | Barreira suprema do mago: bloqueia 1.000 \+ (Resistência × 10\) de qualquer dano e reflete 35% ao atacante. |

## **2\. Classe Física (45 Cartas)**

Oposto exato da Classe Mágica: possui o menor reservatório de Mana (`3.500` no Nível 100\) e por isso opera com **custos baixos de Mana (0 a 450\)**, **15 cartas de ataque físico direto** e **30 cartas de defesa pesada, contra-ataque e postura** que escalam até `3.000 + (Resistência × 10)`.

### Cartas de Ataque Físico (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **01** | phys\_01\_heavy\_slash | **Corte Pesado** | 0 | 0 | Causa 55 \+ (Poder × 10\) de dano físico direto. |
| **02** | phys\_02\_shield\_bash | **Golpe de Escudo** | 5 | 15 | Causa 85 \+ (Poder × 10\) de dano físico e adiciona 40 \+ (Resistência × 3\) de bloqueio no turno. |
| **03** | phys\_03\_pommel\_strike | **Coronhada Precisa** | 10 | 25 | Causa 120 \+ (Poder × 10\) de dano físico com **\+20% de chance de crítico**. |
| **04** | phys\_04\_cleave | **Cutilada Ampla** | 16 | 40 | Causa 175 \+ (Poder × 10\) de dano físico bruto. |
| **05** | phys\_05\_piercing\_thrust | **Estocada Perfurante** | 22 | 55 | Causa 230 \+ (Poder × 10\) de dano físico e ignora **25%** da defesa física do alvo. |
| **06** | phys\_06\_whirlwind | **Golpe Giratório** | 28 | 75 | Desfere 2 golpes de 150 \+ (Poder × 5\) de dano físico cada (rola crítico separadamente). |
| **07** | phys\_07\_crushing\_blow | **Impacto Esmagador** | 35 | 95 | Causa 360 \+ (Poder × 10\) de dano físico e reduz a Resistência do alvo em **15%** por 2 turnos. |
| **08** | phys\_08\_vengeance\_strike | **Golpe de Vingança** | 42 | 115 | Causa 420 \+ (Poder × 10\) de dano físico; causa **\+35% de dano** se o usuário estiver abaixo de 50% de HP. |
| **09** | phys\_09\_armor\_splitter | **Quebra-Armadura** | 50 | 140 | Causa 510 \+ (Poder × 10\) de dano físico e destrói até 500 pontos de escudo do alvo. |
| **10** | phys\_10\_lion\_roar | **Investida do Leão** | 58 | 170 | Causa 620 \+ (Poder × 10\) de dano físico com chance igual a Sorte × 0,35% de atordoar por 1 turno. |
| **11** | phys\_11\_bladestorm | **Tempestade de Lâminas** | 66 | 205 | Desfere 3 cortes rápidos de 260 \+ (Poder × 4\) de dano físico cada. |
| **12** | phys\_12\_earth\_shatter | **Fenda Terrestre** | 75 | 245 | Causa 860 \+ (Poder × 10\) de dano físico e reduz o Poder do inimigo em **15%** por 2 turnos. |
| **13** | phys\_13\_dragon\_fang | **Presa do Dragão** | 84 | 290 | Causa 1.040 \+ (Poder × 10\) de dano físico e ignora **45%** da defesa física. |
| **14** | phys\_14\_titan\_execution | **Execução do Titã** | 92 | 340 | Causa 1.220 \+ (Poder × 10\) de dano físico; causa **\+40% de dano** se o alvo estiver abaixo de 40% de HP. |
| **15** | phys\_15\_world\_breaker | **Ruptura Continental** | 100 | 400 | Técnica marcial suprema: causa 1.450 \+ (Poder × 10\) de dano físico com **\+30% de dano crítico**. |

### Cartas de Defesa Pesada, Contra-Ataque e Postura (30 Cartas) 

| Número | ID | Carta | Nível | Mana | Efeito e Escala |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **16** | phys\_16\_iron\_guard | **Guarda de Ferro** | 0 | 0 | Bloqueia até 75 \+ (Resistência × 10\) de dano físico recebido no turno. |
| **17** | phys\_17\_brace | **Firmar Base** | 3 | 10 | Concede 105 \+ (Resistência × 10\) de defesa mista no turno. |
| **18** | phys\_18\_parry | **Aparar Golpe** | 6 | 15 | Bloqueia 130 \+ (Resistência × 10\) de dano e devolve **25%** do valor bloqueado ao atacante. |
| **19** | phys\_19\_buckler\_wall | **Escudo Levantado** | 9 | 20 | Concede 165 \+ (Resistência × 10\) de bloqueio físico no turno. |
| **20** | phys\_20\_toughness | **Vigor de Ferro** | 12 | 25 | Concede 190 \+ (Resistência × 10\) de defesa e reduz dano crítico sofrido em **\+15%** no turno. |
| **21** | phys\_21\_riposte | **Ripostar** | 15 | 35 | Bloqueia 225 \+ (Resistência × 10\) de dano físico e causa 90 \+ (Poder × 4\) de contra-ataque. |
| **22** | phys\_22\_deflect\_magic | **Desvio Rúnico** | 19 | 45 | Concede 260 \+ (Resistência × 10\) de defesa contra ataques mágicos no turno. |
| **23** | phys\_23\_steel\_stance | **Postura de Aço** | 23 | 55 | Concede 310 \+ (Resistência × 10\) de defesa mista e **\+10% de Resistência** por 2 turnos. |
| **24** | phys\_24\_taunt\_guard | **Provocação Defensiva** | 27 | 65 | Bloqueia 365 \+ (Resistência × 10\) de dano e reduz o Poder do alvo em **10%** por 1 turno. |
| **25** | phys\_25\_thorn\_plate | **Armadura de Espinhos** | 31 | 75 | Concede 420 \+ (Resistência × 10\) de defesa e devolve **35%** do dano bloqueado. |
| **26** | phys\_26\_phalanx | **Formação Falange** | 35 | 85 | Bloqueia até 490 \+ (Resistência × 10\) de dano físico no turno. |
| **27** | phys\_27\_second\_wind | **Fôlego de Combate** | 39 | 95 | Concede 520 \+ (Resistência × 10\) de defesa e restaura **4% do HP Máximo**. |
| **28** | phys\_28\_iron\_will | **Vontade Inabalável** | 43 | 110 | Bloqueia 590 \+ (Resistência × 10\) de dano e concede imunidade a *Atordoamento* por 2 turnos. |
| **29** | phys\_29\_heavy\_fortress | **Bastião de Guerra** | 47 | 125 | Concede 670 \+ (Resistência × 10\) de defesa mista no turno. |
| **30** | phys\_30\_counter\_stance | **Postura de Contra-Ataque** | 51 | 140 | Bloqueia 740 \+ (Resistência × 10\) de dano e devolve 220 \+ (Poder × 5\) ao atacante. |
| **31** | phys\_31\_stone\_body | **Corpo de Rocha** | 55 | 155 | Concede 830 \+ (Resistência × 10\) de defesa e reduz em **20%** o dano de efeitos contínuos por 2 turnos. |
| **32** | phys\_32\_tower\_shield | **Escudo Torre** | 59 | 170 | Bloqueia até 940 \+ (Resistência × 10\) de qualquer tipo de dano no turno. |
| **33** | phys\_33\_gladiator\_guard | **Guarda do Gladiador** | 63 | 185 | Concede 1.030 \+ (Resistência × 10\) de defesa e aumenta o **Poder** em **\+12%** por 2 turnos. |
| **34** | phys\_34\_spell\_breaker | **Quebra-Feitiços** | 67 | 200 | Bloqueia 1.120 \+ (Resistência × 10\) de dano mágico e recupera **80 de Mana** se bloquear magia. |
| **35** | phys\_35\_adamant\_wall | **Muralha de Adamantina** | 71 | 220 | Concede 1.250 \+ (Resistência × 10\) de defesa física no turno. |
| **36** | phys\_36\_unyielding | **Inquebrável** | 75 | 240 | Bloqueia 1.380 \+ (Resistência × 10\) de dano e purifica **1 efeito negativo** (*Sangramento* ou *Veneno*). |
| **37** | phys\_37\_juggernaut | **Marcha do Colosso** | 79 | 260 | Concede 1.520 \+ (Resistência × 10\) de defesa e causa 300 \+ (Resistência × 4\) de dano de impacto. |
| **38** | phys\_38\_mirror\_shield | **Escudo Espelhado** | 83 | 285 | Bloqueia 1.680 \+ (Resistência × 10\) de dano e reflete **40%** do dano bloqueado ao inimigo. |
| **39** | phys\_39\_mountain\_stance | **Postura da Montanha** | 86 | 310 | Concede 1.860 \+ (Resistência × 10\) de defesa mista no turno. |
| **40** | phys\_40\_titan\_skin | **Couraça Titânica** | 89 | 335 | Bloqueia 2.050 \+ (Resistência × 10\) de dano e reduz dano crítico sofrido em **\+30%** no turno. |
| **41** | phys\_41\_dragon\_scale | **Escama de Dragão** | 92 | 360 | Concede 2.250 \+ (Resistência × 10\) de defesa contra ataques físicos e mágicos. |
| **42** | phys\_42\_warlord\_aegis | **Égide do Senhor da Guerra** | 95 | 385 | Bloqueia 2.480 \+ (Resistência × 10\) de dano e restaura **6% do HP Máximo**. |
| **43** | phys\_43\_immortal\_bulwark | **Baluarte Imortal** | 97 | 410 | Concede 2.700 \+ (Resistência × 10\) de defesa e devolve **50%** do valor bloqueado. |
| **44** | phys\_44\_fortress\_god | **Fortaleza Inexpugnável** | 99 | 430 | Bloqueia 2.850 \+ (Resistência × 10\) de qualquer dano no turno. |
| **45** | phys\_45\_absolute\_citadel | **Cidadela Absoluta** | 100 | 450 | Defesa suprema do guerreiro: bloqueia 3.000 \+ (Resistência × 10\) de dano e concede **\+15% de Resistência** por 2 turnos. |

## **2\. Classe Abençoada (45 Cartas)**

Classe equilibrada (`7.500 HP / 7.500 Mana` no Nível 100), construída em 3 pilares iguais: **15 Ataques Sagrados**, **15 Curas e Purificações** e **15 Bênçãos e Proteções** que crescem ao longo dos turnos.

### Cartas de Ataque Sagrado (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **01** | bless\_01\_smite | **Golpe Consagrado** | 0 | 20 | Causa 65 \+ (Poder × 10\) de dano sagrado. |
| **02** | bless\_02\_light\_ray | **Raio de Luz** | 6 | 40 | Causa 110 \+ (Poder × 10\) de dano mágico sagrado e reduz o Poder do alvo em **8%** por 1 turno. |
| **03** | bless\_03\_radiant\_strike | **Corte Radiante** | 12 | 65 | Causa 165 \+ (Poder × 10\) de dano e restaura 60 \+ (Resistência × 2\) de HP ao usuário. |
| **04** | bless\_04\_holy\_lance | **Lança Sagrada** | 19 | 95 | Causa 235 \+ (Poder × 10\) de dano e ignora **20%** da defesa do alvo. |
| **05** | bless\_05\_purifying\_flame | **Chama Purificadora** | 26 | 130 | Causa 310 \+ (Poder × 10\) de dano e remove **1 buff** simples do inimigo. |
| **06** | bless\_06\_sun\_burst | **Clarão Solar** | 33 | 170 | Causa 400 \+ (Poder × 10\) de dano e reduz a Sorte do inimigo em **15%** por 2 turnos. |
| **07** | bless\_07\_crusader\_blow | **Golpe do Cruzado** | 40 | 215 | Causa 495 \+ (Poder × 10\) de dano; causa **\+25% de dano** se o usuário tiver algum buff ativo. |
| **08** | bless\_08\_divine\_hammer | **Martelo Divino** | 48 | 265 | Causa 610 \+ (Poder × 10\) de dano com chance igual a Sorte × 0,35% de atordoar por 1 turno. |
| **09** | bless\_09\_solar\_beam | **Feixe Celestial** | 56 | 320 | Causa 740 \+ (Poder × 10\) de dano sagrado puro (ignora **30%** das defesas). |
| **10** | bless\_10\_retribution | **Retribuição Divina** | 64 | 380 | Causa 880 \+ (Poder × 10\) de dano mais **15%** do dano sofrido no turno anterior. |
| **11** | bless\_11\_angelic\_slash | **Lâmina Angelical** | 72 | 450 | Causa 1.040 \+ (Poder × 10\) de dano e restaura **5% do HP Máximo**. |
| **12** | bless\_12\_starlight\_judgment | **Veredito Estelar** | 80 | 530 | Causa 1.220 \+ (Poder × 10\) de dano com **\+25% de chance de crítico**. |
| **13** | bless\_13\_holy\_nova | **Nova Sagrada** | 88 | 620 | Causa 1.420 \+ (Poder × 10\) de dano ao inimigo e cura 500 \+ (Resistência × 4\) de HP. |
| **14** | bless\_14\_seraph\_wrath | **Ira do Serafim** | 94 | 720 | Causa 1.620 \+ (Poder × 10\) de dano e ignora **45%** de escudos e barreiras. |
| **15** | bless\_15\_divine\_excalibur | **Julgamento da Deusa** | 100 | 850 | Golpe sagrado supremo: causa 1.850 \+ (Poder × 10\) de dano real (ignora defesas) e restaura **8% do HP Máximo**. |

### Cartas de Cura e Purificação (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **16** | bless\_16\_minor\_heal | **Cura Menor** | 0 | 20 | Restaura 140 \+ (Resistência × 5\) de HP imediatamente. |
| **17** | bless\_17\_soothing\_light | **Luz Reconfortante** | 5 | 35 | Restaura 110 \+ (Resistência × 3\) de HP por turno durante **2 turnos**. |
| **18** | bless\_18\_purify | **Purificação** | 10 | 45 | Remove **1 efeito negativo** (*Veneno*, *Sangramento* ou *Maldição*) e cura 160 \+ (Resistência × 4\) de HP. |
| **19** | bless\_19\_holy\_water | **Água Benta** | 17 | 75 | Restaura 280 \+ (Resistência × 6\) de HP imediatamente. |
| **20** | bless\_20\_prayer\_life | **Prece da Vida** | 24 | 110 | Restaura 390 \+ (Resistência × 7\) de HP; cura **\+25%** a mais se o HP estiver abaixo de 40%. |
| **21** | bless\_21\_cleanse\_aura | **Aura Purificadora** | 31 | 145 | Remove **todos os efeitos negativos** simples e restaura 450 \+ (Resistência × 6\) de HP. |
| **22** | bless\_22\_regeneration | **Regeneração Sagrada** | 38 | 185 | Restaura 240 \+ (Resistência × 4\) de HP por turno durante **3 turnos**. |
| **23** | bless\_23\_sanctuary\_mend | **Restauração do Santuário** | 45 | 230 | Restaura 680 \+ (Resistência × 8\) de HP imediatamente. |
| **24** | bless\_24\_mana\_spring | **Fonte de Mana Benta** | 52 | 0 | Restaura **14% da Mana Máxima** imediatamente *(máximo de 2 usos por batalha)*. |
| **25** | bless\_25\_divine\_grace | **Graça Divina** | 60 | 310 | Restaura 960 \+ (Resistência × 9\) de HP e concede **\+10% de Resistência** por 2 turnos. |
| **26** | bless\_26\_sacred\_fountain | **Fonte Sagrada** | 68 | 380 | Restaura 1.220 \+ (Resistência × 10\) de HP imediatamente. |
| **27** | bless\_27\_miracle\_touch | **Toque Milagroso** | 76 | 460 | Restaura 1.500 \+ (Resistência × 10\) de HP e purifica qualquer maldição ativa. |
| **28** | bless\_28\_angelic\_choir | **Coro Angelical** | 84 | 540 | Restaura 620 \+ (Resistência × 5\) de HP por turno durante **3 turnos**. |
| **29** | bless\_29\_goddess\_tear | **Lágrima da Deusa** | 92 | 640 | Restaura 2.050 \+ (Resistência × 10\) de HP e recupera **200 de Mana**. |
| **30** | bless\_30\_resurrection\_light | **Milagre Supremo** | 99 | 780 | Restaura 2.500 \+ (Resistência × 10\) de HP e concede imunidade a debuffs por 2 turnos. |

### Cartas de Bênção e Proteção (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **31** | bless\_31\_holy\_shield | **Escudo Sagrado** | 2 | 25 | Absorve até 75 \+ (Resistência × 10\) de dano no turno. |
| **32** | bless\_32\_blessing\_might | **Bênção da Força** | 8 | 45 | Aumenta o **Poder** efetivo em **\+18%** por 3 turnos. |
| **33** | bless\_33\_blessing\_iron | **Bênção da Proteção** | 14 | 55 | Aumenta a **Resistência** efetiva em **\+18%** por 3 turnos. |
| **34** | bless\_34\_blessing\_fortune | **Bênção da Sorte** | 20 | 60 | Concede **\+18 pontos de Sorte** por 3 turnos (aumenta crítico e fuga). |
| **35** | bless\_35\_sanctuary\_wall | **Barreira do Santuário** | 28 | 110 | Absorve 240 \+ (Resistência × 10\) de dano e reduz o dano de maldições em **30%** por 2 turnos. |
| **36** | bless\_36\_zeal\_aura | **Aura de Zelo** | 35 | 150 | Aumenta o **Poder** em **\+15%** e a **chance de crítico** em **\+15%** por 3 turnos. |
| **37** | bless\_37\_guardian\_angel | **Anjo da Guarda** | 43 | 200 | Bloqueia 450 \+ (Resistência × 10\) de dano no turno; se o escudo quebrar, cura 250 de HP. |
| **38** | bless\_38\_sacred\_oath | **Juramento Sagrado** | 50 | 250 | Aumenta **Poder** e **Resistência** em **\+15%** cada por 3 turnos. |
| **39** | bless\_39\_light\_mantle | **Manto de Luz** | 58 | 300 | Absorve 680 \+ (Resistência × 10\) de dano e reflete **25%** ao atacante. |
| **40** | bless\_40\_celestial\_vigor | **Vigor Celestial** | 66 | 360 | Aumenta o **Poder** em **\+25%** por 3 turnos e restaura **100 de Mana** por turno. |
| **41** | bless\_41\_divine\_bulwark | **Baluarte Divino** | 74 | 420 | Bloqueia 980 \+ (Resistência × 10\) de dano no turno e reduz dano crítico sofrido em **\+25%**. |
| **42** | bless\_42\_halo\_ascension | **Auréola da Ascensão** | 81 | 490 | Aumenta **Poder**, **Resistência** e **Sorte** em **\+20%** cada por 3 turnos. |
| **43** | bless\_43\_archangel\_ward | **Proteção do Arcanjo** | 89 | 570 | Absorve 1.350 \+ (Resistência × 10\) de dano e cura 400 de HP. |
| **44** | bless\_44\_avatar\_light | **Avatar da Luz** | 95 | 660 | Por 3 turnos, seus ataques causam **\+30% de dano** e suas curas restauram **\+30% de HP**. |
| **45** | bless\_45\_goddess\_aegis | **Égide Suprema da Deusa** | 100 | 760 | Absorve 1.700 \+ (Resistência × 10\) de qualquer dano, purifica debuffs e concede **\+25% de Poder** por 2 turnos. |

## **3\. Classe Renegada (45 Cartas)**

Oposto da Classe Abençoada (`7.000 HP / 7.000 Mana` no Nível 100): foca em desgaste contínuo, dreno vital e sabotagem através de **15 Ataques Sombrios com Sangramento**, **15 Cartas de Envenenamento** e **15 Maldições e Evasões Sombrias**.

### Cartas de Ataque Sombrio e Sangramento (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **01** | reneg\_01\_serrated\_cut | **Corte Serrilhado** | 0 | 20 | Causa 60 \+ (Poder × 10\) de dano físico e aplica *Sangramento* (30 de dano/turno por 2 turnos). |
| **02** | reneg\_02\_shadow\_stab | **Punhalada Sombria** | 6 | 40 | Causa 105 \+ (Poder × 10\) de dano com **\+20% de chance de crítico**. |
| **03** | reneg\_03\_blood\_drain | **Drenar Sangue** | 12 | 65 | Causa 150 \+ (Poder × 10\) de dano e cura **35%** do dano causado como HP. |
| **04** | reneg\_04\_artery\_slice | **Corte Arterial** | 19 | 95 | Causa 210 \+ (Poder × 10\) de dano e aplica *Sangramento* (75 de dano/turno por 3 turnos). |
| **05** | reneg\_05\_dark\_fang | **Presa Sombria** | 26 | 130 | Causa 290 \+ (Poder × 10\) de dano; causa **\+30% de dano** se o alvo já estiver sangrando. |
| **06** | reneg\_06\_crimson\_whip | **Chicote Carmesim** | 33 | 170 | Causa 370 \+ (Poder × 10\) de dano e aplica *Sangramento* (120 de dano/turno por 3 turnos). |
| **07** | reneg\_07\_vampiric\_bite | **Mordida Vampírica** | 41 | 220 | Causa 480 \+ (Poder × 10\) de dano e restaura **45%** do dano causado em HP. |
| **08** | reneg\_08\_hemorrhage | **Hemorragia Grave** | 49 | 275 | Causa 580 \+ (Poder × 10\) de dano e dobra o dano atual de *Sangramento* ativo no alvo. |
| **09** | reneg\_09\_abyssal\_claw | **Garra Abissal** | 57 | 330 | Causa 710 \+ (Poder × 10\) de dano sombrio e ignora **30%** da defesa física e mágica. |
| **10** | reneg\_10\_soul\_reaper | **Ceifador de Almas** | 65 | 395 | Causa 850 \+ (Poder × 10\) de dano; se o alvo estiver abaixo de 35% de HP, causa **\+40% de dano**. |
| **11** | reneg\_11\_blood\_nova | **Explosão Sanguínea** | 73 | 465 | Causa 1.000 \+ (Poder × 10\) de dano e aplica *Sangramento* (240 de dano/turno por 3 turnos). |
| **12** | reneg\_12\_nightmare\_slash | **Corte do Pesadelo** | 81 | 545 | Causa 1.180 \+ (Poder × 10\) de dano com **\+25% de dano crítico** adicional. |
| **13** | reneg\_13\_crimson\_feast | **Banquete Carmesim** | 88 | 630 | Causa 1.360 \+ (Poder × 10\) de dano e restaura **50%** do dano causado como HP. |
| **14** | reneg\_14\_abyss\_execution | **Execução Herege** | 94 | 730 | Causa 1.580 \+ (Poder × 10\) de dano mais 120 de dano bônus para cada debuff ativo no inimigo. |
| **15** | reneg\_15\_eclipse\_cataclysm | **Eclipse Sanguinário** | 100 | 850 | Golpe supremo do renegado: causa 1.800 \+ (Poder × 10\) de dano, aplica *Sangramento* (400/turno por 3 turnos) e cura **30%** do dano. |

### Cartas de Envenenamento e Toxinas (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **16** | reneg\_16\_poison\_dart | **Dardo Envenenado** | 2 | 20 | Causa 45 \+ (Poder × 10\) de dano e aplica *Envenenamento* (35/turno por 3 turnos, ignora defesa). |
| **17** | reneg\_17\_venom\_coat | **Lâmina Tóxica** | 7 | 45 | Causa 90 \+ (Poder × 10\) de dano e aplica *Envenenamento* (55/turno por 3 turnos). |
| **18** | reneg\_18\_toxic\_cloud | **Nuvem Tóxica** | 14 | 70 | Aplica *Envenenamento* (90/turno por 3 turnos) e reduz a Resistência do alvo em **10%**. |
| **19** | reneg\_19\_viper\_fang | **Picada da Víbora** | 21 | 100 | Causa 195 \+ (Poder × 10\) de dano e aplica *Envenenamento* (115/turno por 3 turnos). |
| **20** | reneg\_20\_acid\_spit | **Toxina Corrosiva** | 28 | 135 | Causa 260 \+ (Poder × 10\) de dano, destrói até 250 de escudo e aplica *Envenenamento* (130/turno). |
| **21** | reneg\_21\_paralytic\_poison | **Veneno Paralisante** | 35 | 175 | Aplica *Envenenamento* (160/turno por 3 turnos) e reduz o Poder do inimigo em **15%** por 2 turnos. |
| **22** | reneg\_22\_miasma | **Miasma Pútrido** | 42 | 215 | Causa 380 \+ (Poder × 10\) de dano e aplica **2 cargas** de *Envenenamento* (130/turno cada por 3 turnos). |
| **23** | reneg\_23\_venom\_burst | **Detonação Tóxica** | 50 | 265 | Causa 520 \+ (Poder × 10\) de dano; causa **\+35% de dano** se o alvo estiver envenenado. |
| **24** | reneg\_24\_black\_widow | **Peçonha da Viúva** | 58 | 320 | Causa 640 \+ (Poder × 10\) de dano e aplica *Envenenamento* (230/turno por 3 turnos). |
| **25** | reneg\_25\_necrotic\_bile | **Bile Necrótica** | 66 | 380 | Causa 760 \+ (Poder × 10\) de dano e reduz qualquer cura recebida pelo inimigo em **50%** por 3 turnos. |
| **26** | reneg\_26\_plague\_wind | **Vento da Peste** | 74 | 445 | Aplica *Envenenamento* (310/turno por 3 turnos) e reduz **Poder** e **Resistência** do alvo em **15%**. |
| **27** | reneg\_27\_hydra\_venom | **Veneno de Hidra** | 82 | 520 | Causa 1.020 \+ (Poder × 10\) de dano e aplica *Envenenamento* (360/turno por 3 turnos). |
| **28** | reneg\_28\_soul\_rot | **Podridão da Alma** | 89 | 600 | Causa 1.180 \+ (Poder × 10\) de dano e drena **150 de Mana** do inimigo. |
| **29** | reneg\_29\_toxic\_pandemic | **Pandemia Abissal** | 95 | 690 | Causa 1.350 \+ (Poder × 10\) de dano e aplica **2 cargas** de *Envenenamento* (260/turno cada por 3 turnos). |
| **30** | reneg\_30\_oblivion\_toxin | **Toxina do Esquecimento** | 99 | 790 | Causa 1.550 \+ (Poder × 10\) de dano e aplica *Envenenamento Letal* (480/turno por 3 turnos, ignora imunidades). |

### Cartas de Maldição e Evasão Sombria (15 Cartas)

| \# | ID | Carta | Nível | Mana | Efeito e Escala |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **31** | reneg\_31\_shadow\_cloak | **Manto das Sombras** | 0 | 25 | Absorve 65 \+ (Resistência × 10\) de dano e concede **\+12% de esquiva** no turno. |
| **32** | reneg\_32\_curse\_frailty | **Maldição da Fragilidade** | 9 | 45 | Reduz a **Resistência** efetiva do inimigo em **20%** por 3 turnos. |
| **33** | reneg\_33\_curse\_lethargy | **Maldição da Letargia** | 15 | 55 | Reduz o **Poder** efetivo do inimigo em **20%** por 3 turnos. |
| **34** | reneg\_34\_hex\_misfortune | **Praga do Infortúnio** | 22 | 75 | Reduz a **Sorte** do inimigo em **25 pontos** por 3 turnos (reduz críticos adversários). |
| **35** | reneg\_35\_smoke\_veil | **Véu de Fumaça Negra** | 29 | 115 | Concede 22% \+ (Sorte × 0,4%) de esquiva no turno; se falhar, bloqueia 210 \+ (Resistência × 10\). |
| **36** | reneg\_36\_mana\_leech | **Sanguessuga Arcana** | 36 | 150 | Drena até 180 de Mana do inimigo e transfere para o usuário. |
| **37** | reneg\_37\_curse\_agony | **Maldição da Agonia** | 44 | 195 | Por 3 turnos, o inimigo sofre 110 \+ (Poder × 3\) de dano sombrio toda vez que usar uma carta de ataque. |
| **38** | reneg\_38\_dark\_barrier | **Barreira Profana** | 51 | 245 | Absorve 480 \+ (Resistência × 10\) de dano e aplica *Sangramento* (90/turno) se o inimigo atacar. |
| **39** | reneg\_39\_silence\_hex | **Selo de Silenciamento** | 59 | 300 | Aumenta em **\+35%** o custo de Mana das cartas do inimigo por 2 turnos. |
| **40** | reneg\_40\_shadow\_step | **Passo Fantasma** | 67 | 360 | Concede 30% \+ (Sorte × 0,4%) de anular o próximo ataque; se atingir, reduz 650 \+ (Resistência × 10\). |
| **41** | reneg\_41\_curse\_decay | **Maldição da Decadência** | 75 | 425 | Reduz **Poder** e **Resistência** do inimigo em **22%** cada por 3 turnos. |
| **42** | reneg\_42\_abyssal\_shroud | **Mortalha Abissal** | 83 | 495 | Absorve 980 \+ (Resistência × 10\) de dano e drena 200 de Mana do atacante. |
| **43** | reneg\_43\_soul\_shackle | **Grilhões da Alma** | 90 | 575 | Impede o inimigo de usar cartas de Cura ou Escudo por 2 turnos e causa 400 \+ (Poder × 5\) de dano. |
| **44** | reneg\_44\_dark\_pact | **Pacto Sombrio** | 96 | 660 | Sacrifica **8% do HP atual** para aumentar seu **Poder** em **\+35%** por 3 turnos e recuperar **350 de Mana**. |
| **45** | reneg\_45\_lord\_of\_curses | **Maldição do Abismo Eterno** | 100 | 780 | Absorve 1.500 \+ (Resistência × 10\) de dano e reduz **Poder**, **Resistência** e **Sorte** do inimigo em **25%** por 3 turnos. |

### Como Funciona As Batalhas

Para batalhar o jogador precisa acessar a função “Caçar”, nessa tela será apresentado a ele um série de inimigos que variam de acordo com a Cidade que ele se encontra. Os inimigos vão estar separados por sub-mapas daquela Cidade.

Ao selecionar o oponente a luta é iniciada, tanto o personagem, tanto o alvo possuem a mesma quantidade inicial de carta e a cada turno de forma automática e respeitando o seu turno cada um irá retirar de forma aleatória uma carta do seu deck.

Nota: Monstros possuem decks baseados em todas as cartas disponíveis no jogo. Sim, eles podem usar cartas exclusivas de classes, cartas básicas e tudo baseado no nível do monstro e seus atributos. O monstro nada mais é que um personagem PvE em todos em alguns sentidos lógicos, possuem atributos como o personagem, HP, mana…

Nota 2: A batalha possui 50 turnos máximos, caso as cartas do deck acabem, o deck é retornado ao valor inicial e a luta continua até ter um vencedor. Se chegarmos a 50 turnos e ninguém vencer, a luta é interrompida e temos um empate\!

Nota 3: A minha visão é essa, uma luta de cartas, mas automático e simples a cada turno alguém desce uma carta e a luta segue até termos um vencedor ou um empate.

> **Atualização 0.3 — Batalhas**
>
> * O combate é automático e exibido turno a turno (arena, carta jogada, barras de HP/Mana, dano flutuante, Fugir e destaque da companheira na intervenção), sempre na velocidade normal. O jogador age primeiro.
> * As cartas são sorteadas sem reposição; quando o deck acaba, ele volta completo.
> * O monstro usa um deck do mesmo tamanho do deck do jogador.
> * Só é possível caçar com **25% de HP ou mais** (o botão fica bloqueado abaixo disso).
> * **Entrada em região:** uma sub-região é liberada um nível antes do mínimo da sua faixa (`nível < mínimo − 1` bloqueia — ex.: Bosque das Sombras, mínimo 11, abre no nível 10); abaixo disso os botões dos monstros ficam bloqueados e mostram o nível exigido.
> * **Provisório:** dano crítico base de 150%, aumentado pelo Poder e reduzido pela Resistência do alvo.
> * **Provisório:** HP do monstro = 230 + nível × 48 (chefes ×2); Mana = 250 + nível × 55 (chefes ×1,5).
> * **Provisório:** vitória paga 8 + nível × 4 de Ouro (chefes ×5) e 35 + nível × 15 de XP (chefes ×4).
> * **Provisório:** chance de drop de 45% + 0,3% por ponto de Sorte, +15 pontos percentuais com A Riqueza, teto de 95%. A Sorte também dá chance de drop em dobro (Sorte ÷ 200).
> * **Pendente:** a fuga hoje só acontece pela carta Fumaça de Fuga (com menos de 30% de HP; chance de 30% + Sorte × 0,9, teto de 90%). A fuga geral pela Sorte, descrita em Atributos, ainda não existe.
> * **Pendente:** alguns efeitos de cartas estão simplificados (lista no final do documento).

> **Atualização — Waifu como companheira (0.6.20, Opção 2, Fase 1)**
>
> * A Waifu é uma **companheira de luta, não uma carta**: o herói escolhe uma na aba "Companheira" do Deck (0.6.24 — antes era na ficha do herói) e pode trocá-la quando quiser, ou removê-la (0.6.25) para ficar sem nenhuma. Só as desbloqueadas são selecionáveis; as bloqueadas mostram o requisito.
> * **Desbloqueio:** Elena ao se registrar na Guilda (Rank F); Ignis-Lia no Rank D; Sylphie e Freya ao chegar a Kaelis (nível 36); Morgana e Kaelen ao chegar a Zarik (nível 71 + Rank A).
> * **Passiva permanente** (enquanto a Waifu está ativa): Elena +10% de cura; Sylphie +5 de Sorte; Ignis-Lia +5% de dano; Morgana +10% de dano crítico; Freya +5% de Resistência; Kaelen +5% de Poder.
> * **Intervenção automática, 1x por luta**, no início do turno do jogador (mesmo atordoado; nunca se a luta já acabou): Elena e Sylphie quando o HP cai abaixo de 30% — Elena cura 25% do HP máx e purifica os efeitos negativos, Sylphie concede regeneração de 8% do HP máx por turno durante 3 turnos. Ignis-Lia, Morgana, Freya e Kaelen no turno 8 — Ignis-Lia causa dano mágico de Fogo (Nv×9,6 + Poder×10,8) e aplica Queimadura (Nv×1,6/turno por 3 turnos); Morgana destrói 100% das barreiras do alvo e causa dano mágico de Escuridão (Nv×11,2 + Poder×12); Freya causa dano mágico de Água (Nv×6,8 + Poder×8,4) e cria barreira física e mágica de (Nv×5,6 + Resistência×7,2) cada; Kaelen causa dano mágico de Terra (Nv×7,6 + Poder×9), cria barreiras de (Nv×6,4 + Resistência×8,4) e reduz o Poder do alvo em 20% por 2 turnos.
> * **Afinidade (1–5):** +1 por vitória com a Waifu equipada (teto 5); cada nível multiplica os valores da intervenção por (1 + 0,05 × (afinidade − 1)). No nível 5 a Waifu ganha uma skin cosmética, sem efeito numérico. A afinidade de cada Waifu é guardada separadamente e sobrevive à troca de companheira.
> * **Provisório:** todos os valores de intervenção e de escala por afinidade são [PROV] e serão calibrados por simulação.
> * A bênção da Deusa (Riqueza / Poder Divino / Trabalhador) é separada das Waifus e não muda.

> **Atualização — Preparação de batalha (0.6.21, Opção 2, Fase 2)**
>
> * A estratégia fica **antes** da luta: o combate continua automático e o jogador decide na preparação.
> * **Postura de batalha** (as mesmas 3 do trabalho): Cauteloso causa 10% menos dano e recebe 15% menos dano; Equilibrado é neutro; Ambicioso causa 15% mais dano e recebe 15% mais dano. A postura é escolhida na tela de Caçar (controle segmentado, antes da luta) e persiste no save (`battlePosture`; sem o campo, Equilibrado). Ela multiplica o dano direto que o herói causa e recebe; DoTs não passam pelo caminho de dano, então a postura não os afeta.
> * **A intervenção da Waifu não segue a postura** (a companheira age sozinha): o dano e a cura da intervenção usam os valores próprios da Fase 1, sem multiplicador de postura.
> * **Reconhecimento do monstro** na tela de Caçar, no botão de cada monstro: fraqueza elemental e tendência do deck. Fraqueza segue o círculo Fogo > Vento > Terra > Água > Fogo e Luz contra Escuridão (Neutro não tem fraqueza). A tendência é uma amostra determinística do deck procedural do monstro (mesma montagem da luta, com semente fixa do ID): físico, mágico ou equilibrado (o tipo de ataque com 60% ou mais das cartas de ataque).
> * **3 presets de deck** no menu Deck: cada espaço salva o deck atual e carrega quando o jogador quiser. Um preset só é salvo/carregado se for um deck válido (1–20 cartas, todas liberadas para o nível do herói, no máximo 5 cópias de cada); espaço vazio ou preset inválido mostra erro e não troca o deck.
> * **Provisório:** todos os multiplicadores de postura são [PROV] e serão calibrados por simulação (a vantagem elemental gentil ×1,15/×0,85 vem só na Fase 3).

> **Atualização — Vantagem elemental e bônus contra espécie (0.6.22, Opção 2, Fase 3)**
>
> * Cada carta tem um **elemento** (`fogo`/`vento`/`terra`/`agua`/`luz`/`escuridao`/`neutro`; sem o campo, Neutro): Fogo 10, Água 6, Vento 8, Terra 7, Luz 45, Escuridão 32, Neutro 87. A atribuição segue o nome e o efeito da carta, com revisão manual (16 exceções explícitas — ex.: Água Benta é Luz, Chuva Estelar é Fogo, veneno não tem elemento, maldições simples do básico são Neutro). O elemento aparece na carta, ao lado do tipo ("Ataque · Fogo").
> * **Vantagem elemental** no dano direto das cartas: ×1,15 quando o elemento da carta vence o do monstro, ×0,85 quando perde (círculo Fogo > Vento > Terra > Água > Fogo; Luz contra Escuridão é vantagem mútua). Neutro, mesmo elemento e pares fora do círculo não mudam o dano. Monstros sem elemento (examinadores, duelistas) contam como Neutro.
> * **Bônus contra espécie:** o parser reconhece "+X% de dano contra <espécie>" no texto da carta e o bônus só vale quando a espécie do alvo confere (ou quando o alvo é chefe, no caso de "Chefes"). 6 cartas têm o bônus (valores do catálogo v1.2): Lança Sagrada +25% contra Mortos-Vivos e Demônios; Presa do Dragão +30% contra Dragões; Quebra-Armadura +25% contra Constructos; Investida do Leão +25% contra Feras e Harpias; Bola de Fogo +20% contra Planta; Julgamento da Deusa +25% contra Monstros Míticos e Chefes.
> * **DoTs e a intervenção da Waifu não seguem a vantagem elemental** (mesmo critério da postura na Fase 2): DoTs são descontados direto no início do turno e a intervenção não usa carta.
> * **Provisório:** o multiplicador ×1,15/×0,85 é [PROV] e será calibrado por simulação. A primeira calibragem (200 lutas por faixa/classe, antes/depois) não mostrou variação catastrófica — a maior foi −11,5 p.p. (Física nv73 vs Cão Infernal, cartas de Vento fracas contra Fogo) — e os valores foram mantidos.

> **Atualização — Governança automática dos chefes e contratos por espécie/elemento (0.6.23, Opção 2, Fase 4)**
>
> * Os **3 chefes do jogo usam a Governança 1x no turno 8, automaticamente**, no início do turno do chefe (mesmo atordoado; nunca se a luta já acabou): Minotauro de Pedra — Colapso Sísmico, 730 de dano físico; Hidra Criogênica — Dilúvio Glacial, 965 de dano mágico + −25% de Poder e Resistência do herói por 3 turnos; Ignis, Dragão Imperador — Decreto do Imperador, 1300 de dano mágico + Queimadura Abissal de 100 por turno por 3 turnos. Valores do catálogo v1.2, [PROV]. Não há outros chefes no jogo — examinadores e duelistas não são chefes e não usam Governança.
> * **A postura do herói se aplica ao dano da Governança** (a Governança é o ataque do próprio chefe, então Cauteloso recebe 15% menos e Ambicioso 15% mais) — diferente da intervenção da Waifu, que age sozinha e não segue a postura. A Queimadura Abissal é um DoT e não passa pelo caminho de dano, como os outros DoTs.
> * **Contratos por espécie/elemento:** o contrato pode pedir uma espécie ou um elemento em vez de um monstro exato — `recordKill` casa pelo nome exato (comportamento antigo, preservado) ou pela espécie/elemento do abatido. 4 contratos novos no mural: Feras à Solta (derrotar 6 Feras, Verena Rank F); Mortos que Andam (derrotar 3 Mortos-Vivos, Verena Rank D); Maré Hostil (derrotar 4 monstros de Água, Kaelis Rank C); Filhos do Abismo (derrotar 4 Demônios, Zarik Rank B). A linha do alvo na Guilda mostra a espécie ou o elemento ("Derrotar 6× Fera", "Derrotar 4× monstros de Água"); a categoria dos novos contratos é Subjugação.
> * **Provisório:** todos os valores de Governança são [PROV] e serão calibrados por simulação.
> * Com esta fase, a **Opção 2 está completa** (Fases 0–4): espécie/elemento nos monstros, Waifu como companheira, preparação de batalha, vantagem elemental e bônus contra espécie, Governança dos chefes e contratos por espécie/elemento — pronta para revisão do Pablo e merges juntos, em ordem (PRs #24, #25, #26 e #27 seguem abertas sem merge).

> **Atualização — Redesign da Companheira: escolha no Deck, card compacto (0.6.24)**
>
> * A escolha/troca das 6 Waifus **sai da ficha do Herói e vive numa aba própria "Companheira" no Deck**: o Deck ganha abas Cartas / Preparação / Companheira (a aba é só estado de UI — `deckTab` opcional em `UiState`, sem campo no save; Cartas é a aba padrão). A aba Preparação reúne os 3 presets de deck, que antes ficavam junto com as cartas.
> * Na **ficha do Herói só aparece a ativa, em resumo compacto** (retrato, passiva, intervenção, afinidade em corações e botão "Trocar no Deck", que abre o Deck já na aba Companheira); **se nenhuma foi escolhida, nenhum card de companheira aparece no Herói**.
> * **Card compacto (~200 px, antes ~580 px):** retrato lateral (96 px no desktop, 76 px no celular), 1 coluna no celular e 2 no desktop; passiva e intervenção em blocos separados com rótulo; a bloqueada mostra cadeado sobre o retrato, o requisito e uma barra de progresso até ele (nível e/ou rank); a ativa ganha selo "Ativa" e borda de destaque.
> * **Nenhuma mecânica muda:** desbloqueio, afinidade (1–5, skin no nível 5), seleção (`selectWaifu`), valores de passiva/intervenção, ouro/XP e save continuam os da Fase 1; não há botão de remover companheira (não existe esse mecanismo — trocar é escolher outra desbloqueada).
>
> **Atualização — Ajustes da Companheira: botão Remover e classe no lugar do elemento (0.6.25)**
>
> * A companheira ativa pode ser **removida**: botão "Remover" no resumo da ativa no Herói e no card da ativa na aba Companheira do Deck. Remover zera a ativa (`clearWaifu`) e mantém a afinidade de cada Waifu guardada — se ela for escolhida de novo, volta com a afinidade de antes. Depois de remover, o Herói não mostra nenhum card de companheira.
> * **Regra dos elementos:** só monstros e chefes têm elemento. As Waifus **não têm elemento, só classe** — o card passa a mostrar papel · classe · cidade (Elena Abençoada, Sylphie Mágica, Ignis-Lia Mágica, Morgana Renegada, Freya Abençoada, Kaelen Física). O campo `element` continua nos dados como legado, sem exibição e sem uso no cálculo do dano da intervenção.
>

> **Atualização — Batalha polida (0.6.26)**
>
> * O botão **Pular sai da arena**: durante a luta só ficam **Fugir** (com confirmação) e **velocidade 2×** (interruptor com estado ativo visível). **Fugir encerra a exibição da luta e volta para Caçar** — a luta é pré-simulada (`fight()` calcula e aplica o resultado quando a caçada começa) e a arena só reproduz os passos, então o botão abandona a exibição e **não muda recompensa, HP ou Mana**; a fuga com recompensa zerada continua sendo só a da carta Fumaça de Fuga (`fled`).
> * A **companheira aparece na arena**: chip permanente ao lado do herói (retrato, nome, passiva e estado **Pronta/Usada**; nada se nenhuma foi escolhida) e **destaque na intervenção** — no passo em que ela age, a tela escurece e o retrato grande desliza com nome e descrição da intervenção, ficando 2× mais tempo na tela; a entrada da intervenção também fica em destaque no log. O gatilho (HP < 30% ou turno 8), os valores, a afinidade e o desbloqueio **não mudam** — o passo só ganha a marca `waifu` no `Frame` (`src/core/combat.ts`), e o `Replay` ganha a companheira ativa (`waifu?`, só estado de UI, fora do save).
> * **Carta jogada sem o rótulo `IMG_CARD_*`**: quando a carta não tem arte entregue, a arena mostra só o ícone do tipo, sem o ID cru (o deck continua mostrando o rótulo). As 15 básicas já têm arte (Aura Protetora entre elas), então a carta do print já aparece com a arte real.
> * **Animações por passo** (a arena recria o HTML a cada passo): balanço contínuo do herói e do monstro (fase em `--bob-phase`), avanço de quem ataca, tremor + flash de quem recebe dano, número de dano flutuante, virada da carta jogada, brilho da barreira em carta de defesa, barra de HP animando do valor antigo ao novo, pulso de HP baixo (≤ 30%) e pulso do selo de turno; mini-log com as 3 últimas entradas. Tudo com as variáveis dos 3 temas e respeitando `prefers-reduced-motion` (que já pula a reprodução).
>
> **Atualização — Ajustes da batalha (0.6.27)**
>
> * **A barreira agora aparece:** o `Frame` carrega a maior barreira ativa de cada lado (`shield`), e a arena mostra o escudo com o valor sobre o herói (ex.: "Barreira 90") enquanto ela durar no turno — antes o `Frame` não tinha nenhum dado de barreira, então a arena só adivinhava pelo tipo da carta do passo e a barreira ficava invisível justamente quando absorvia o ataque do inimigo. **Atenção:** a Aura Protetora é uma barreira *mágica* (só absorve dano mágico); um ataque físico atravessa sem tocá-la.
> * **Barreira quebrando:** quando uma barreira é consumida até zerar, a arena mostra o efeito de quebra (rachadura + selo "Barreira quebrada!") e o log registra "A barreira de {name} quebrou!" (`core.combat.shield_break`).
> * **Crítico com efeito próprio:** o passo que causa ao menos um crítico carrega a marca `crit` no `Frame` — a arena mostra o número de dano maior e dourado, o selo "CRÍTICO!" e um tremor mais forte, distinto do dano normal.
> * **Chip da companheira sem confusão:** a passiva fica com o rótulo "Passiva" (sempre ativa) e o estado da intervenção vira "Intervenção pronta" / "Intervenção usada" — as chaves `ui.arena.waifu_ready`/`waifu_used` saem.
> * **Waifu como carta:** na intervenção, em vez de só o retrato grande sobre a tela, a Waifu entra **como uma carta jogada** — retrato, nome e habilidade deslizando/virando no centro (`waifu-card-play`), com o fundo escurecido só como pano de fundo. Nada sem nenhuma companheira escolhida.
> * **Tela só do Log:** o botão **Log** na batalha abre o histórico completo organizado por turno (T1, T2...), com intervenção, crítico e barreira quebrada marcados; a reprodução pausa enquanto a tela está aberta. O mini-log da arena continua resumido (3 últimas entradas).
>
> **Atualização — Luta Contínua, Lotes 0 e 1 (0.6.30)**
>
> * **A velocidade 2× sai da arena:** o botão de velocidade some — durante a luta só ficam **Fugir** (com confirmação) e **Log**. A reprodução passa a ser sempre na velocidade normal (1,3 s por passo, 2,6 s no passo da intervenção, que continua com duração dobrada para ser lido).
> * **Núcleo puro da luta:** `fight()` é dividido em `resolveFight()` — puro e determinístico, sem notificações nem transações — e `fight()`, que só aplica os descritores do núcleo. A luta manual não muda em nada (mesmo ouro, XP, level-up, drop, afinidade, derrota e stats); o núcleo é o pré-requisito da luta contínua, que vai re-simulá-lo luta a luta com semente fixa.
> * **Notas de arena (mesma revisão 0.6.30, pedido do Pablo):** na vitória da caça normal, o fim de luta tem **Lutar novamente** (nova luta contra o mesmo monstro, com a mesma postura e o mesmo deck salvos) e **Voltar a Caçar** (o antigo "Continuar"); a revanche respeita as guardas da caça (HP < 25%, sem deck, Mana abaixo da carta mais barata — botão desabilitado com o motivo) e não existe contra chefe (o cooldown global de 12 h é do Lote 2). O botão **Estatísticas** abre o comparativo jogador × oponente — dano causado/recebido, barreiras usadas e valor total absorvido, críticos, cartas jogadas, intervenções da Waifu e turnos — calculado só dos `Frame`s; o `Frame` passa a fotografar os totais acumulados de barreiras. O mini-log sai da tela da luta e o registro completo sai da tela de fim de luta; o log continua só na tela do Log, pelo botão **Log**. As cartas do turno aparecem lado a lado (uma de cada lado) e uma faixa fixa mostra a última carta de cada lado (nome + efeito). i18n: saldo +16 chaves por idioma (1103 → 1119).
> * **Luta contínua — núcleo (Lote 2, mesma revisão 0.6.30):** `src/core/fightIdle.ts` (`start/preview/progress/finish/settle`, no molde do trabalho idle): 1 luta por ciclo de 15 min, máx. 24 lutas em 6 h, contra um monstro comum, via o núcleo puro `resolveFight()` com semente determinística (`startedAt`) — recarregar não permite "rolar de novo". Paradas: derrota (caminho existente — 10% do ouro, HP 1, volta a Verena, uma única vez), Mana zerada, duração cumprida — **sem parada em 30% de HP** (decisão do Pablo). A Waifu participa (passiva + intervenção 1×/luta) mas não ganha afinidade; contratos progridem como na manual. O XP do preview é o XP de verdade: no Nv 100 a recompensa é descartada (o preview soma 0 na luta — `addXp` zera o XP no máximo), então a notificação final e o IFA mostram 0 de XP no Nv 100. Uma atividade idle por vez (sem Clone, que é o Lote 2b). **Cooldown global do chefe (regra nova, decisão D11):** uma luta contra qualquer chefe trava **todos** os chefes por **12 h** (um só relógio, `bossFoughtAt`, contado do início da luta, ganhe ou perca); o botão de todos os chefes na Caçar mostra o mesmo tempo restante e fica desabilitado; com o cooldown expirado, a revanche contra chefe volta a aparecer. Ainda sem UI de início em Caçar, sem IFA de luta e sem a notificação final da sequência (Lote 3). i18n: +8 chaves por idioma (1119 → 1127).
> * **Clone — segunda fila (Lote 2b, mesma revisão 0.6.30):** criado na **Oficina** como uma fabricação — ouro + materiais da cidade (Verena 50 + 5× flor_de_orvalho + 5× minerio_de_cobre; Kaelis 350 + 5× lotus_glacial + 5× minerio_de_mitril; Zarik 1500 + 5× orquidea_de_sangue + 5× minerio_de_orichalcum — taxas ajustadas no Lote 4, ver abaixo), sem selos e sem reembolso se expirar sem uso. Só pode ser criado com o jogador **sem nenhuma ação em andamento** (decisão C4) e leva **2 minutos fixos** para ficar pronto, com contagem regressiva `02:00` → `00:00` na Oficina (relógio real — fechar o jogo não cancela; as 6 h contam de quando ficou pronto). **1 clone por vez**, dura **6 h**, sem botão "dispensar" (C5). Atribuição fixa: o **clone sempre faz o TRABALHO e o herói sempre faz a LUTA** — o clone não tem HP/Mana próprios, não usa deck nem Waifu e não pode morrer numa luta. Com o Clone ativo, o jogador tem **2 filas ao mesmo tempo**; sem ele, continua 1 atividade por vez. A expiração encerra a fila do clone com o `finishWork()` normal (marcado como do Clone) e a luta do herói continua; a derrota do herói não para o clone; a morte por idade liquida as duas filas e o clone morre junto. Ainda sem IFA duplo e sem a marca "Clone" no texto da notificação final do trabalho (Lote 3). i18n: +13 chaves por idioma (1127 → 1140).
> * **Luta contínua — UI, IFA e notificações (Lote 3, mesma revisão 0.6.30):** em Caçar, cada monstro comum tem o botão **Luta contínua** ao lado de **Lutar**; o painel de início mostra o resumo por luta e a duração (mesmas 5 opções do trabalho, padrão 6 h) com o aviso de que não há parada de segurança; com a sequência em andamento, o placar mostra relógio, próxima luta, lutas/vitórias, ouro, XP, HP/Mana e drops, com o botão **Encerrar luta contínua**. O IFA acompanha a luta (balão e painel próprios com monstro, lutas, ouro, XP, drops, HP/Mana e tempo restante) e, com o Clone, mostra **dois balões** — luta e trabalho, cada um com sua atividade e seu tempo — com o aviso de parada projetada (Mana ou HP, pela média das lutas até agora). Ao fim da sequência, uma única notificação (guilda, ação Caçar): concluída, encerrada manualmente ou parada por falta de Mana; na derrota, só a notificação normal de morte. O trabalho do clone aparece marcado com "Clone · " no texto da notificação. Guardas de início: sem chefe/exame/duelo, sem outra atividade sem Clone, HP ≥ 25%, deck equipado. i18n: +26 chaves por idioma (1140 → 1166).
> * **Luta contínua — calibração (Lote 4, mesma revisão 0.6.30):** simulação com o "herói típico" por faixa (classe Física, pontos livres 60/25/15, deck no molde do deck do monstro, postura Equilibrado, sem Waifu, bênção Trabalhadora, 500 de ouro): 24 sequências de 6 h por cenário, 5 faixas (Nv 10/30/50/70/90) × monstro 10 níveis abaixo, do mesmo nível e 10 acima, pelo `previewFight` real. **Taxa de vitória e lutas até parar (faixas travadas em `luta-continua-calibracao.test.ts`, margens largas):** 10 abaixo ~4–5 lutas e quase sempre vence; mesmo nível ~2–3 lutas; 10 acima ~1–2 lutas e vence cerca de metade; nenhuma sequência do mesmo nível chega às 24 lutas a partir do Nv 50. **Orçamento por luta (analítico, das cartas e das curvas):** Mana por luta ~70 (Nv 10) → ~1050 (Nv 90) — a Mana permite ~9 lutas no Nv 10 e ~3 no Nv 90; dano sofrido por luta ~28% do HP (Nv 10) → ~49% (Nv 50+, mesmo nível) — o HP é o limitador principal, porque não há recuperação entre lutas nem parada em 30% (decisão D3). **Ouro/XP por hora real:** o teto da fórmula (4 lutas/hora × recompensa) nunca é alcançado; com a derrota e a penalidade de 10% do ouro incluídas, o rendimento líquido por janela de 6 h no mesmo nível fica em ~4–8% do teto (ex.: Nv 30 contra a Gárgula de Pedra: ~123 ouro e ~728 XP líquidos, contra o teto de 3072 ouro e 11640 XP) — a melhor estratégia da contínua é o monstro ~10 níveis abaixo, e a luta contínua é conveniência, não farm. **Economia do Clone (único ajuste de constante):** a renda do trabalho em 6 h é 180 ouro + 360 XP (Verena), 960 + 1080 (Kaelis) e 3780 + 2640 (Zarik); com a tabela do Lote 2b (300/1200/3000) o clone só se pagava em 11,7 h / 8,5 h / 5,5 h — em Verena e Kaelis, nunca em ouro dentro das 6 h de vida. Taxas novas (materiais 5+5 inalterados): Verena 50, Kaelis 350, Zarik 1500 — custo total em ouro 100/510/1950 e payback ~3,1–3,3 h, metade da vida do clone; o resto é lucro em ouro, mais todo o XP e os itens da segunda fila. Nenhuma mecânica muda (dano, deck, curvas, cadência e paradas iguais); sem chave i18n nova (1166 por idioma); sem quebra de save. Os números exatos da simulação são os que os testes afirmam — se a rodada no chat principal divergir das faixas, ajustar as faixas, não o jogo.
> * **Rebase + renumeração feitos (Lote 5, fechamento):** rebase sobre a main `17c906c` feito e GDD renumerado de 0.6.28 para **0.6.30** (a branch paralela `feature/waifus-novos-nomes` usa 0.6.30 localmente, sem push — ela será renumerada para 0.6.31 no rebase dela); o `LOG_images.txt` e o `ART_READY` da main foram mantidos (353/353 — a branch não toca arte). A branch paralela `feature/waifus-novos-nomes` toca os mesmos arquivos (`combat.ts`, `save.ts`, `views.ts`, i18n, 5 docs) e não foi testada junto com esta — o merge das duas precisa de reconciliação manual. O rodapé de versão (Beta 0.7 · rev. 0.6.29) NÃO faz parte desta branch — está na branch separada `fix/versao-exibida`. Validação pós-rebase (clone, 10/12/2026): `npm test` 544/545 — só 1 falha, pré-existente na main (`batalha-polida.test.ts`, rótulo IMG_CARD_*; já falhava na main `7d312fe`); `npm run build` OK; playthrough dirigido 18/18 nos 3 idiomas (pt-BR/en/es).
>
### Perda de HP, Perda de Mana e Morte

Ao lutar o jogador perde HP e Mana, esses valores não regeneram sozinhos, ele irá precisar comer ou dormir para recuperar esses atributos parcialmente ou por completo. Se ele der mole e iniciar uma luta com pouco HP e morrer\! Ele irá renascer no Templo da Deusa na cidade inicial do jogo.

Nota: Ele pode comer algo nas Tavernas presentes em todas as cidades do jogo, ou dormir na Hospedaria que também está presente em todas as cidades\!

Nota 2: O templo da Deusa por sua vez só está presente na cidade inicial de Verena.

Note 3:  
**Regra de Mana Insuficiente:** Se o sistema sortear uma carta cujo custo de Mana seja maior que a Mana atual do lutador, a carta falha por falta de energia e o personagem executa um **Golpe Exausto** (`15 + Poder × 5` de dano físico, custo 0). Isso pune decks mal equilibrados cheios de cartas caras.  
**Adaptação das Cartas Básicas ao Modo Automático:**

* **Fumaça de Fuga (`basic_15_smoke_bomb`):** Ao ser sorteada, verifica o HP atual. Se o jogador estiver com **menos de 30% de HP**, aciona a tentativa de fuga; se estiver acima de 30%, converte o efeito em **\+25% de esquiva** no turno para não desperdiçar a jogada.  
* **Poções (`basic_04` e `basic_05`):** São consumidas normalmente ao serem sorteadas (se o HP ou Mana já estiverem cheios, concedem um pequeno escudo residual de `50` pontos no turno).

### Inventário

*Interdimensional e Ciclo de Itens*

A bolsa do aventureiro possui **capacidade infinita**, empilha itens idênticos automaticamente (`x999+`) e permite descartar excessos ou vender diretamente no mercado de qualquer cidade (onde o bônus **O Trabalhador** rende **\+12% de ouro**).

#### Tipos de Itens

| Categoria  | Origem  | Função no Jogo  |
| :---- | :---- | :---- |
| Coletáveis  | Função **Trabalhar** (Idle) nas 5 profissões: *Flores, Minérios, Agricultura, Lenhador e Algodão*.  | Matéria-prima básica para fabricação, contratos da Guilda e venda direta.  |
| Drops de Monstros  | Vitórias na função **Caçar** (influenciados por *Sorte* e pelo bônus **A Riqueza**).  | Componentes raros de monstros usados em receitas avançadas e entregas de Rank.  |
| Fabricados  | Oficina / Alquimia nas Cidades (combina *Coletáveis* \+ *Drops de Monstros*).  | **Rações de Viagem** (recuperam HP/Mana sem voltar à Taverna), **Talismãs Temporários** (ex.: \+5% ATK por 30 min em *Efeitos Ativos*) e **Pacotes Comerciais** de alto valor.  |

Nota: No caso de itens fabricados, é possível usá-los diretamente no inventário.

> **Atualização 0.3 — Oficina (todos os valores de talismãs e pacotes são Provisórios)**
>
> | Item | Receita | Taxa (Ouro) | Resultado |
> | :---- | :---- | :---: | :---- |
> | Pão de Viagem | 3 Trigo Dourado | 5 | +20% HP |
> | Ração de Viagem | 2 Flor-de-Orvalho + 1 Gel de Slime | 10 | +25% HP e +20% Mana |
> | Elixir de Mana | 3 Lótus Glacial | 25 | +35% Mana |
> | Banquete do Herói | 3 Fruto Abissal | 60 | +60% HP e Mana |
> | Talismã da Fúria | 2 Presa de Lobo + 5 Minério de Cobre | 40 | +5% ATK por 30 min |
> | Talismã do Saber | 2 Couro Leve + 5 Algodão Macio | 40 | +3% XP por 60 min |
> | Talismã da Fortuna | 3 Gel de Slime + 5 Flor-de-Orvalho | 40 | +5 Sorte por 30 min |
> | Pacote Comercial de Verena | 10 Madeira de Carvalho + 10 Algodão Macio + 2 Couro Leve | 30 | Venda: 220 |
> | Pacote Comercial de Kaelis | 10 Pinho Prateado + 10 Lã-Flor Térmica + 2 Pele Invernal | 100 | Venda: 950 |
> | Pacote Comercial de Zarik | 10 Ébano Vulcânico + 10 Seda Ignífuga + 2 Cinza Demoníaca | 300 | Venda: 2.400 |
>
> Usar de novo o mesmo talismã ou pergaminho renova o tempo, sem acumular. Comida não pode ser usada durante o trabalho nem com HP e Mana cheios. As receitas de comida também são **Provisórias**.

### Cidade

#### Verena — A Cidade do Santuário (Níveis 1 a 35\)

* **Lore:** Erguida em um vale verdejante cercado por moinhos de água e muralhas de pedra clara. É o berço de todos os aventureiros e o **único local do mundo que abriga o Templo da Deusa** — ponto de escolha da bênção inicial, renascimento em caso de morte em combate e salão de linhagem após a morte por velhice.  
* **Serviços Disponíveis:** Templo da Deusa, Taverna *O Javali Dourado*, Hospedaria *Descanso da Lua*, Mercado Local e Guilda (Ranks F a D).

#### Sub-Regiões de Caça (`Caçar`) — Verena

| Sub-Região (`ID`)  | Nível  | Monstros & Chefes | Perfil de Deck PvE | Drops Principais |
| :---: | :---: | :---: | :---: | :---: |
| **Campos Esmeralda** (`submap_01_emerald_fields`)  | 1 – 10  | • Slime Azul (Nv. 1\) • Coelho Chifrudo (Nv. 4\) • Lobo Cinzento (Nv. 8\)  | Cartas Básicas de ataque e defesa simples; baixa Mana.  | Gel de Slime, Couro Leve, Presa de Lobo.  |
| **Bosque das Sombras** (`submap_02_whisper_woods`)  | 11 – 22  | • Goblin Batedor (Nv. 12\) • Javali Blindado (Nv. 17\) • Treant Jovem (Nv. 21\)  | Mistura Cartas Básicas \+ cartas iniciais **Físicas** e **Renegadas** (veneno leve).  | Adaga Enferrujada, Presa de Javali, Casca Viva.  |
| **Ruínas do Antigo Altar** (`submap_03_ancient_ruins`)  | 23 – 35  | • Esqueleto Guardião (Nv. 25\) • Gárgula de Pedra (Nv. 30\) • **\[CHEFE\] Minotauro de Pedra** (Nv. 35\)  | Alta Resistência física e golpes pesados; o Chefe exige uso de *Quebra-Guarda* ou dano mágico/real.  | Osso Antigo, Fragmento Rúnico, **Núcleo do Minotauro** *(Chefe)*.  |

#### Coleta Idle ("Trabalho") — Tier 1 (Verena)

| Profissão  | Item Coletável (`ID`)  | Uso Principal  |
| :---- | :---- | :---- |
| Flores  | Flor-de-Orvalho (`item_col_dew_flower`)  | Base para poções e rações leves de cura.  |
| Minérios  | Minério de Cobre (`item_col_copper_ore`)  | Contratos de ferreiro da Guilda Rank F–E.  |
| Agricultura  | Trigo Dourado (`item_col_golden_wheat`)  | Produção de Pão de Viagem (restaura HP fora de luta).  |
| Lenhador  | Madeira de Carvalho (`item_col_oak_wood`)  | Construção de caixotes comerciais e reparos.  |
| Algodão  | Algodão Macio (`item_col_soft_cotton`)  | Fabricação de bandagens e tecidos leves.  |

#### Kaelis — Metrópole das Torres Arcanas (Níveis 36 a 70\)

**Lore:** Grande centro acadêmico e mercante situado nas planícies frias do norte. Suas torres de pedra cinza abrigam magos pesquisadores, caravanas comerciais e mercenários veteranos. **Não possui Templo da Deusa** — morrer aqui envia o personagem de volta para Verena.  
**Serviços Disponíveis:** Taverna *Cálice Congelado*, Hospedaria *Torre Azul*, Mercado Arcano e Guilda (Ranks C a B — não há nenhum contrato de Rank A; um jogador Rank A em Kaelis só vê os contratos C e B, e em Zarik vê os de Rank S, um Rank acima do seu).

#### Sub-Regiões de Caça (`Caçar`) — Kaelis

| Sub-Região (`ID`)  | Nível  | Monstros & Chefes  | Perfil de Deck PvE  | Drops Principais |
| :---: | :---: | :---: | :---: | :---: |
| **Pinheiros Gélidos** (`submap_04_frost_pines`)  | 36 – 47 | • Lobo Invernal (Nv. 38\) • Elemental de Gelo (Nv. 43\) • Yeti das Neves (Nv. 47\)  | Cartas **Mágicas** de gelo (reduzem Poder do jogador) e escudos arcanos.  | Pele Invernal, Cristal de Gelo, Garra de Yeti.  |
| **Desfiladeiro do Vento** (`submap_05_gale_canyon`)  | 48 – 59 | • Harpia Tempestuosa (Nv. 50\) • Bandido Renegado (Nv. 55)\* • Grifo Real (Nv. 59\)  | Alta Sorte/crítico. *Nota: Bandido Renegado conta como **NPC** (ativa \+10% defesa de O Trabalhador).*  | Pena de Vento, Selo de Mercenário, Pluma de Grifo. |
| **Mina Cristalina** (`submap_06_crystal_mines`)  | 60 – 70 | • Golem de Mitril (Nv. 62\) • Wyvern Glacial (Nv. 67\) • **\[CHEFE\] Hidra Criogênica** (Nv. 70\) | Combina cartas **Mágicas** e **Abençoadas** (regenera HP); a Hidra exige explosão de dano.  | Núcleo de Mitril, Escama de Wyvern, **Coração Glacial** *(Chefe)*. |

#### Coleta Idle ("Trabalho") — Tier 2 (Kaelis)

| Profissão  | Item Coletável (`ID`)  | Uso Principal  |
| :---: | :---: | :---: |
| Flores  | Lótus Glacial (`item_col_glacial_lotus`)  | Base para elixires de restauração de Mana. |
| Minérios  | Minério de Mitril (`item_col_mithril_ore`)  | Contratos de alta recompensa na Guilda Rank C–B.  |
| Agricultura  | Raiz-das-Neves (`item_col_snow_root`)  | Ensopado Térmico (restaura HP e Mana simultaneamente).  |
| Lenhador  | Pinho Prateado (`item_col_silver_pine`)  | Talismãs de resistência elemental.  |
| Algodão  | Lã-Flor Térmica (`item_col_frost_cotton`)  | Tecidos nobres para venda e contratos mercantes.  |

#### Zarik — Fortaleza da Fronteira Abissal (Níveis 71 a 100\)

**Lore:** Bastião militar erguido com rocha vulcânica e ferro negro na borda das terras demoníacas. Sob um céu permanentemente alaranjado, apenas aventureiros de elite ousam cruzar seus portões em busca do Nível 100 antes que a velhice os alcance.  
**Serviços Disponíveis:** Taverna *Brasa Viva*, Hospedaria *Refúgio de Ferro*, Mercado Negro de Relíquias e Guilda (Rank S).

#### Sub-Regiões de Caça (`Caçar`) — Zarik

| Sub-Região (`ID`)  | Nível  | Monstros & Chefes  | Perfil de Deck PvE  | Drops Principais  |
| :---: | :---: | :---: | :---: | :---: |
| **Planície de Cinzas** (`submap_07_crimson_ashlands`)  | 71 – 80  | • Cão Infernal (Nv. 73\) • Cavaleiro do Abismo (Nv. 77\) • Quimera Ígnea (Nv. 80\)  | Cartas **Renegadas** (maldições pesadas, sangramento) e ataques físicos brutais.  | Cinza Demoníaca, Placa Abissal, Chifre de Quimera.  |
| **Cratera de Drakkar** (`submap_08_drakkar_crater`)  | 81 – 90  | • Salamandra Gigante (Nv. 83\) • Golem de Obsidiana (Nv. 87\) • Dragão Vermelho Jovem (Nv. 90\)  | Queimaduras acumulativas e altíssimo HP/Resistência.  | Escama Ígnea, Coração de Obsidiana, Garra Dracônica.  |
| **Cidadela do Eclipse** (`submap_09_eclipse_citadel`)  | 91 – 100  | • General Demônio (Nv. 93\) • Arquilich Abissal (Nv. 97\) • **\[CHEFE\] Ignis, Dragão Imperador** (Nv. 100\) | Decks completos de Nível 100 usando cartas supremas de todas as classes.  | Essência Abissal, Grimório Sombrio, **Coroa de Ignis** *(Chefe)*.  |

#### Coleta Idle ("Trabalho") — Tier 3 (Zarik) 

| Profissão  | Item Coletável (`ID`)  | Uso Principal  |
| :---: | :---: | :---: |
| Flores  | Orquídea de Sangue (`item_col_blood_orchid`)  | Elixires supremos de HP e purificação.  |
| Minérios  | Minério de Orichalcum (`item_col_orichalcum_ore`)  | Metal lendário de altíssimo valor comercial.  |
| Agricultura  | Fruto Abissal (`item_col_abyss_fruit`)  | Banquete do Herói (restaura grande parcela de HP/Mana).  |
| Lenhador  | Ébano Vulcânico (`item_col_ebony_wood`)  | Relíquias de ataque para o slot de Efeitos Ativos.  |
| Algodão  | Seda Ignífuga (`item_col_fire_cotton`)  | Contratos de suprimento militar Rank S. |

*A mecânica de **Trabalho (Idle)** transforma o tempo fora de combate em coleta de recursos e desgaste físico realista, conectando diretamente o atributo **Sorte**, o consumo de **Mana**, as **Tavernas/Hospedarias** e a central de **Notificações**.*

## **1\. Regras Gerais e Fluxo de Execução (PWA)**

* **Exclusividade de Ação:** O personagem não pode iniciar um **Trabalho** enquanto estiver em combate no menu **Caçar**, nem iniciar uma caçada enquanto estiver trabalhando. Caso o jogador precise lutar antes do prazo acabar, pode clicar em **Encerrar Trabalho Agora** para recolher o que já foi produzido até aquele minuto.  
* **Tempo Máximo de 6 Horas (24 Ciclos de 15 min):** O trabalho é calculado por *timestamp* real (funciona normalmente mesmo com o navegador ou PWA fechado) e para automaticamente ao atingir **6 horas (360 minutos)**.  
* **Escala por Cidade:** Os recursos obtidos dependem da cidade onde o jogador está no momento (**Verena**, **Kaelis** ou **Zarik**), divididos nas 5 profissões: **Flores**, **Minérios**, **Agricultura**, **Lenhador** e **Algodão**.  
* **Relatório em Notificações:** Ao atingir 6 horas (ou ser interrompido por falta de Mana, por HP baixo ou cancelamento), um relatório completo é enviado para o ícone de **Notificações** na barra superior, detalhando itens obtidos, XP ganho, Mana gasta e todos os mini-eventos ocorridos durante o turno.

> **Atualização 0.3 — Trabalho**
>
> * O jogador **escolhe a duração, de 15 min a 6 h**.
> * Efeitos usados durante o trabalho valem a partir do próximo ciclo; os ativos no início valem até expirar.
> * Os sorteios dos mini-eventos não mudam ao recarregar a página.
* **Efeito na hora (Revisão 0.5.2, alterado na 0.6.18):** HP e Mana do personagem acompanham o trabalho ciclo a ciclo: o custo de cada ciclo é descontado assim que o ciclo termina, e as barras da interface mostram o valor atual. O efeito de um mini evento **não** é mais aplicado na hora: quando o evento ocorre, o trabalho pausa nele e gera **uma só notificação** (`work.event_pending`) — o ciclo só vale depois que o jogador escolhe uma das 2 opções na tela de Trabalho (ver §3). O relatório final continua mostrando o total e usa a mesma conta, então os números batem. Eventos ocorridos com o jogo fechado pausam o trabalho e são notificados ao reabrir.

## **2\. Consumo de Mana, Rendimento e Trava de Exaustão**

Cada ciclo de **15 minutos** consome uma pequena taxa fixa de Mana e gera itens que vão direto para o **Inventário Interdimensional**:

| Cidade (Tier) | Custo Base por Ciclo (15 min) | Custo Total (6 Horas) | Itens Base por Ciclo | XP de Personagem por Ciclo |
| :---: | :---: | :---: | :---: | :---: |
| **Verena** (Nv. 1–35)  | 2 Mana | 48 Mana | 1 a 2 itens | \+15 XP |
| **Kaelis** (Nv. 36–70)  | 5 Mana | 120 Mana | 2 a 3 itens | \+45 XP |
| **Zarik** (Nv. 71–100)  | 10 Mana | 240 Mana | 3 a 4 itens | \+110 XP |

* **Sinergia com Bônus da Deusa (*O Trabalhador*):** Ao concluir a coleta, aplica-se **\+15% de itens totais** (arredondados para cima) e, ao vendê-los no mercado da cidade, o jogador recebe **\+12% de ouro**.  
* **Parada por Falta de Mana:** Se a Mana chegar a `0` antes das 6 horas (somando o gasto normal \+ mini-eventos), o personagem interrompe o trabalho por exaustão naquele ciclo, salva todo o progresso acumulado até ali e envia o aviso nas **Notificações**.
* **Parada por HP Baixo (Revisão 0.6.18):** Se um mini evento deixar o HP em **30% ou menos do máximo**, o trabalho encerra naquele ciclo (notificação `work.hp_low`) e o progresso até ali é salvo. O trabalho **não começa** com HP ≤ 30% do máximo (erro `core.error.work_low_hp` — "Descanse antes de trabalhar").

## **3\. Sistema de Mini-Eventos (Baseado em Sorte)**

A cada ciclo de **15 minutos**, o jogo rola uma checagem de evento influenciada pelo atributo **Sorte** (`0` a `100`) e pela **postura** escolhida ao iniciar o trabalho (Revisão 0.6.18). Quanto menor a Sorte, maior a chance de pequenos acidentes de trabalho drenarem HP e Mana; quanto maior a Sorte, maior a chance de trabalhar ileso ou encontrar bônus extras. Quando um evento ocorre, o trabalho **pausa** nele: o ciclo só vale depois que o jogador escolhe uma das 2 opções na tela de Trabalho (ver "Escolhas" abaixo). Sem decisão, o trabalho não avança nem encerra sozinho; encerrar o trabalho com um evento pendente descarta só esse ciclo.

#### Postura (Revisão 0.6.18)

Escolhida ao iniciar o trabalho (padrão: **Equilibrado**) e guardada no turno (`idle.posture`):

| Postura | Chance de evento ruim | Chance de evento bom | Dano dos eventos ruins | Recompensa (XP e itens) |
| :---: | :---: | :---: | :---: | :---: |
| **Cauteloso** | × 0,5 | × 0,8 | −50% | −10% |
| **Equilibrado** | como antes | como antes | como antes | como antes |
| **Ambicioso** | × 1,5 | × 1,5 | +50% | +20% |

Ruim + bom nunca passa de 59% por ciclo, qualquer que seja a Sorte e a postura.

#### Escolhas (Revisão 0.6.18)

* **Evento ruim — Jogar seguro:** metade do dano (HP e Mana, arredondado para baixo), mas perde o XP do ciclo.
* **Evento ruim — Arriscar:** dano total, +25% de XP no ciclo.
* **Evento bom — Guardar os itens:** os itens extra entram como antes (ex.: Colheita Farta +3 itens).
* **Evento bom — Trocar por XP:** os itens extra viram **+5 XP cada**, em vez de itens.

O sorteio é determinístico (semente = início do trabalho): recarregar a página não permite "rolar de novo", e a decisão fica guardada por ciclo (`idle.decisions`), então o trabalho retoma exatamente do ponto em que parou.

***Regra de Segurança Vital (Revisão 0.6.18 — substitui o piso de 1 HP da 0.5.2):** Nenhum mini-evento pode deixar o personagem a 1 de HP. O trabalho não começa com HP ≤ **30% do máximo** e encerra no ciclo em que um evento deixa o HP em 30% ou menos do máximo (o maior dano de um evento é 7% do HP máx, então o HP final fica sempre acima de 23% do máximo). O objetivo continua sendo deixar o personagem machucado e cansado após horas de serviço, incentivando o uso da **Taverna**, **Hospedaria** ou **Rações Fabricadas** antes da próxima caçada — sem o deixar à beira da morte por horas.*

***Sem repetição (Revisão 0.6.18):** o mesmo evento ruim não sai em ciclos consecutivos no mesmo turno — se o sorteio repetir o evento do ciclo anterior, o ciclo segue sem evento.*

#### Tabela de Mini-Eventos por Profissão

| Profissão  | Mini-Eventos Negativos *(Perda de HP e Mana)*  | Mini-Eventos Positivos *(Bônus de Sorte)*  |
| :---: | :---: | :---: |
| **Flores** (`work_flowers`)  | • *Espinho Venenoso:* `-4% HP Máx` e `-5 Mana` • *Pólen Sonífero:* `-12 Mana` extra  | • *Broto Raro:* `+2 flores` extras no ciclo  |
| **Minérios** (`work_mining`)  | • *Desmoronamento Leve:* `-7% HP Máx` e `-8 Mana` • *Picareta Presa:* `-15 Mana` extra  | • *Veio Puro:* `+2 minérios` extras no ciclo  |
| **Agricultura** (`work_farming`)  | • *Insolação no Campo:* `-5% HP Máx` e `-10 Mana` • *Ferramenta Quebrada:* `-8 Mana` extra  | • *Colheita Farta:* `+3 itens agrícolas` extras  |
| **Lenhador** (`work_woodcutting`)  | • *Galho Cadente:* `-6% HP Máx` e `-6 Mana` • *Farpas Profundas:* `-4% HP Máx`  | • *Tronco Nobre:* `+2 madeiras` extras no ciclo  |
| **Algodão** (`work_cotton`)  | • *Picada de Insetos:* `-3% HP Máx` e `-6 Mana` • *Alergia à Fibra:* `-10 Mana` extra  | • *Fardo Intacto:* `+2 algodões` extras no ciclo  |

## **4\. Exemplo de Registro na Aba "Notificações"**

Ao finalizar um turno de 6 horas em **Verena** (ex.: profissão *Minérios*, com Sorte baixa):

> **\[Relatório de Trabalho Concluído — Minérios (6h00)\]**

> * **Itens Coletados:** 34x Minério de Cobre *(+5 bônus de O Trabalhador \= 39x)*  
> * **Experiência Ganha:** \+360 XP  
> * **Gasto Total de Mana:** \-69 Mana *(48 base \+ 21 de imprevistos)*  
> * **Desgaste Físico:** \-14% de HP *(2x Desmoronamento Leve durante a escavação)*  
> * **Aviso:** *Seu personagem está ferido e cansado. Visite a Taverna ou Hospedaria antes de caçar.*

### Guilda

*A **Guilda dos Aventureiros** opera como uma organização internacional independente presente nas três cidades (**Verena**, **Kaelis** e **Zarik**), unindo as funções **Caçar**, **Trabalhar** e **Inventário** por meio de contratos remunerados, reputação e ascensão de patente do **Rank F ao Rank S**.*

## **1\. Cartão de Aventureiro e Hierarquia de Ranks (F a S)**

Ao se registrar gratuitamente em **Verena**, o personagem recebe sua **Placa de Aventureiro** — um cartão mágico que registra seus feitos e muda de material conforme sua patente sobe.

Para subir de Rank, o jogador precisa acumular **Pontos de Mérito da Guilda (PMG)** concluindo contratos e vencer um **Exame de Promoção** (duelo contra um Instrutor NPC da Guilda ou abate de um monstro chefe).

| Rank  | Material da Placa  | Cidade Sede  | Requisito (Nível / PMG)  | Exame de Promoção  | Benefício Permanente  |
| :---: | :---: | :---: | :---: | :---: | :---: |
| F | Madeira com estrela  | Verena  | Nível 1 / 0 PMG  | Registro Inicial  | Acesso aos contratos básicos de Verena.  |
| E | Cobre  | Verena  | Nível 10 / 150 PMG  | Derrotar *Instrutor Novato* (NPC Nv. 10\)  | Desconto de **5%** na Taverna e Hospedaria  |
| D | Ferro  | Verena  | Nível 22 / 500 PMG  | Derrotar *Javali Blindado Alfa* (Nv. 22\)  | Libera **3º slot** de missão ativa simultânea + desconto de **5%** na Taverna e Hospedaria.  |
| C | Prata  | Kaelis  | Nível 36 / 1.200 PMG  | Derrotar *Examinador de Kaelis* (NPC Nv. 36\)  | Autorização para contratos de Kaelis + desconto de **5%** na Taverna e Hospedaria \+ Título *Veterano*.  |
| B | Ouro  | Kaelis  | Nível 50 / 2.800 PMG  | Derrotar *Grifo Real* (Nv. 59\)  | Desconto de **10%** na Taverna e Hospedaria.  |
| A | Mitril com asas  | Kaelis  | Nível 65 / 5.500 PMG  | Derrotar *Comandante da Guilda* (NPC Nv. 65\)  | Autorização para viajar a **Zarik** \+ Título *Mestre de Armas*.  |
| S | Adamantina com ouro e aura  | Zarik  | Nível 85 / 12.000 PMG  | Derrotar *Dragão Vermelho Jovem* (Nv. 90\)  | Pagamento extra de **\+10% PMG** \+ Título *Lenda Viva*.  |

**Sinergia de Classe e Bênção:** Todos os Exames de Promoção contra Instrutores/Comandantes contam como batalha contra **NPC**, ativando o bônus de **\+10% de defesa** para quem escolheu **O Trabalhador**. 

## **2\. O Mural de Missões (4 Categorias de Contratos)**

O quadro de avisos de cada cidade exibe contratos alinhados ao Rank atual do jogador (e até 1 Rank acima, para aventureiros que gostam de risco). Não existe nenhum contrato de Rank A em `CONTRACTS` (15 contratos): um jogador Rank A em Kaelis só vê contratos C e B, e em Zarik vê os contratos de Rank S (um Rank acima do seu).

1. **Subjugação (Combate):** Exterminar uma quantidade específica de monstros em uma sub-região (ex.: *Derrotar 6 Lobos Cinzentos nos Campos Esmeralda*).  
2. **Suprimentos & Coleta (Trabalho/Inventário):** Entregar itens coletáveis ou fabricados diretamente do Inventário Interdimensional (ex.: *Entregar 20 Minérios de Cobre* ou *5 Pães de Viagem*).  
3. **Duelo & Escolta (NPCs):** Enfrentar bandidos procurados ou mercenários rivais em lutas 1v1 com decks completos de classe.  
4. **Caçada de Elite (Chefes):** Contratos especiais de alto pagamento para derrotar os Chefes de cada cidade (*Minotauro de Pedra*, *Hidra Criogênica* e *Ignis, Dragão Imperador*).

## **3\. Regras de Execução, Rotação e Recompensas**

* **Limite de Contratos Ativos:** O jogador começa podendo aceitar até **2 missões simultâneas** (sobe para **3** a partir do Rank D), permitindo combinar uma missão de caça com uma de coleta na mesma região.  
* **Rotação do Mural (Ciclo de 6 Horas):** O mural renova seus contratos automaticamente a cada **6 horas** (sincronizado com o ciclo máximo de *Trabalho Idle*), ou pode ser atualizado manualmente pagando uma pequena taxa em ouro na recepção.  
* **Multiplicador da Deusa (*A Riqueza*):** Todo ouro pago como recompensa de missão recebe **\+12% de bônus** automaticamente na entrega do contrato.  
* **Selos da Guilda e Efeitos Ativos:** Além de Ouro, XP e PMG, contratos de Rank D ou superior concedem **Selos da Guilda**, moeda exclusiva trocada no balcão por pergaminhos consumíveis que ativam bônus temporários na barra de **Efeitos Ativos** do personagem:  
  * *Tônico de Foco Marcial (15 Selos):* `+3% ATK` por 60 minutos.  
  * *Pergaminho de Sabedoria (20 Selos):* `+2% de XP de Nível` por 120 minutos.  
  * *Amuleto da Fortuna (25 Selos):* `+5 de Sorte` por 60 minutos.

### 4\. Exemplos de Contratos por Cidade

| Cidade  | Rank  | Nome do Contrato  | Objetivo  | Recompensa Base  |
| :---: | :---: | :---: | :---: | :---: |
| Verena  | F | Praga nos Campos  | Derrotar 5x **Slime Azul**  | 60 Ouro \+ 40 XP \+ 15 PMG  |
| Verena  | F | Encomenda da Forja  | Entregar 15x **Minério de Cobre**  | 140 Ouro \+ 90 XP \+ 30 PMG  |
| Verena  | D | Ameaça nas Ruínas  | Derrotar 1x **Minotauro de Pedra** *(Chefe)*  | 550 Ouro \+ 420 XP \+ 90 PMG \+ 5 Selos  |
| Kaelis  | C | Colheita sob Gelo  | Entregar 25x **Lótus Glacial**  | 950 Ouro \+ 750 XP \+ 140 PMG \+ 10 Selos  |
| Kaelis  | B | Estrada Segura  | Derrotar 4x **Bandido Renegado** *(NPC)*  | 1.800 Ouro \+ 1.400 XP \+ 240 PMG \+ 18 Selos  |
| Zarik  | S  | O Flagelo de Drakkar  | Derrotar 1x **Ignis, Dragão Imperador** *(Chefe)*  | 15.000 Ouro \+ 12.000 XP \+ 1.200 PMG \+ 80 Selos |

> **Atualização 0.3 — Mural, contratos e títulos**
>
> * Registro na Guilda: em Verena, a partir do nível 1.
> * Os contratos extras que completam o mural foram **aprovados**.
> * **Provisório:** 5 contratos por rotação (além dos aceitos). A atualização paga custa 30 / 150 / 600 Ouro (Verena / Kaelis / Zarik) vezes o número da atualização na rotação. Contratos já resgatados continuam concluídos até a rotação.
> * **Provisório:** contratos Escolta da Caravana (Verena, E), Procurado: Salteadores (Kaelis, C), Coração sob o Gelo (Kaelis, B, Hidra Criogênica) e Duelo na Fronteira (Zarik, S).
> * **Provisório:** duelistas Mercenário Rival (Nv. 14), Líder dos Salteadores (Nv. 48) e Caçadora de Recompensas (Nv. 82), disponíveis apenas com o contrato ativo.
> * O título *Veterano* vale para os Ranks C e B (**Provisório**).

## **5\. Legado da Guilda (Conexão com Morte por Velhice)**

Quando um personagem atinge o fim da vida por velhice (**90 anos**, ou **120 anos** se alcançou o Nível 100\) e o jogador cria um sucessor no Templo da Deusa (ex.: *"Filho de \[Nome\]"*), a Guilda registra o antecessor no **Livro dos Heróis**. Se o personagem anterior alcançou pelo menos o **Rank B**, seu herdeiro já inicia a jornada diretamente no **Rank E** com `150 PMG` iniciais e recebe um desconto permanente de **5%** nas hospedarias como reconhecimento familiar.

> **Atualização 0.3 — Serviços, viagem e linhagem**
>
> * **Provisório:** Taverna custa 20 Ouro (+35% HP e +20% Mana); Hospedaria custa 50 Ouro (recupera tudo). Descontos de Rank se aplicam.
> * **Provisório:** viagem custa 100 Ouro. Kaelis exige nível 36; Zarik exige nível 71 e Rank A.
> * O desconto familiar de 5% na hospedaria **soma** com o desconto de Rank (**Provisório**).

# Notificações

## **1\. Experiência Visual e Comportamento (PC e Mobile PWA)**

A central de **Notificações** fica fixada na **Barra Superior** ao lado da Carteira e funciona como um **Painel Lateral (Drawer)** no PC ou **Modal Deslizante** no smartphone, mantendo o tema ativo escolhido.

* **Indicador Inteligente no Ícone:**  
  * **Sem novidades:** Ícone neutro.  
  * **Notificações comuns/recompensas:** Contador numérico dourado (`1` a `99+`).  
  * **Alerta Crítico (Prioridade Alta):** Ícone pulsa discretamente em vermelho/âmbar quando há aviso de **HP crítico**, **interrupção de trabalho por falta de Mana** ou **alerta de velhice**.  
* **Filtros por Aba:** `Todas` \| `Trabalho` \| `Guilda & Caça` \| `Personagem` \| `Sistema`.  
* **Controles Rápidos:** Botões para **Marcar todas como lidas** e **Limpar lidas** (notificações críticas não lidas não são apagadas por engano).  
* **Histórico Leve (Save Local):** Armazena automaticamente as **50 notificações mais recentes** (as mais antigas são descartadas conforme entram novas), evitando que o *save* do navegador cresça demais ao longo de meses.  
* **Toasts Flutuantes (In-Game):** Eventos instantâneos enquanto você joga (como *Subiu de Nível* ou *Meta de Contrato Atingida*) exibem um mini-aviso discreto no topo por 3 segundos e ficam registrados no painel.

> **Atualização 0.3 — Notificações**
>
> * Vitórias comuns não geram notificação; o resultado aparece na arena.
> * Também há avisos de exame liberado, rotação do mural, nova versão instalada e backup recomendado (**Provisório:** a cada 7 dias sem exportar).
> * **Pendente:** botão "Atualizar Agora". Hoje o PWA atualiza sozinho e apenas avisa.

## **2\. Categorias, Gatilhos e Ações Rápidas**

Cada notificação pode carregar um **botão de atalho direto** para economizar cliques e melhorar a fluidez no celular:

| Categoria | Gatilhos do Jogo | Conteúdo Exibido | Botão de Ação Rápida |
| :---- | :---- | :---- | :---- |
| **Trabalho (Idle)** | • Fim das 6 horas máximas • Parada antecipada por Mana 0  • Cancelamento manual | Resumo expansível: total de itens coletados (+15% se *O Trabalhador*), XP ganho, Mana gasta e lista dos mini-eventos de Sorte que tiraram HP/Mana. | Ir para Taverna *(se HP \< 50%)* ou Ver Inventário |
| **Personagem & Idade** | • **Aniversário Semanal** (\+1 ano) • **Alertas de Velhice** (80, 85 e 89 anos — ou 110, 115 e 119 no Nv. 100\) • **Subida de Nível** | Aviso da nova idade e tempo estimado de vida restante; ao subir de nível, informa \+1 ponto de atributo livre e novas cartas desbloqueadas. | Distribuir Pontos ou Editar Deck |
| **Guilda & Contratos** | • Objetivo de contrato concluído • Novo **Exame de Promoção** liberado • Rotação do Mural (a cada 6h) | Nome do contrato finalizado e prévia das recompensas (Ouro, XP, PMG e Selos). | Resgatar na Guilda |
| **Combate & Sobrevivência** | • Derrota em caçada e renascimento em **Verena**  • Caça bloqueada com \< 25% de HP (o botão fica desabilitado; não há alerta preventivo) | Registro de quem derrotou o personagem, cidade onde ocorreu e confirmação de retorno ao Templo da Deusa com 1 HP. | Ir para Hospedaria |
| **Efeitos Ativos** | • Buff temporário expirado (Tônicos da Guilda ou Talismãs fabricados) | Informa qual bônus acabou (ex.: *Tônico de Foco Marcial \+3% ATK*). | Abrir Inventário |
| **Sistema & PWA** | • Nova versão do jogo baixada em segundo plano • Backup do save recomendado | Aviso de atualização automática pronta para aplicar sem perder progresso. | Atualizar Agora |

## **3\. Níveis de Prioridade Visual**

Para o jogador bater o olho e saber o que exige atenção imediata:

* **Nível 1 — Informativo (Borda Neutra):** Rotação do mural da Guilda, fim de efeito ativo simples, atualização do PWA.  
* **Nível 2 — Progresso & Recompensa (Borda Dourada):** Trabalho de 6h concluído sem ferimentos graves, contrato da Guilda pronto para entrega, Level Up, aniversário semanal.  
* **Nível 3 — Crítico / Atenção (Borda Vermelha):** Trabalho interrompido por falta de Mana, personagem ferido por acidentes de trabalho (`HP < 30%`), morte em combate, e **contagem regressiva de velhice** (últimos 5 anos antes dos 90 ou 120 anos).

## **4\. Arquitetura Multi-Língua**

Para respeitar o requisito de preparar o jogo para múltiplos idiomas sem quebrar o histórico salvo quando o jogador trocar o idioma nas **Ajustes**, o sistema **nunca salva texto pronto no banco de dados**. Ele salva apenas a **chave de tradução** e os **parâmetros numéricos**.

Assim, se o jogador jogar em **PT-BR** hoje e mudar para **EN-US** amanhã, todas as 50 notificações antigas são traduzidas na hora automaticamente. 

> **Atualização 0.3 — Multi-língua (fechada na Beta 0.7, revisão 0.6.6):** as notificações usam chaves de tradução, assim como os textos da interface e do extrato da carteira.

> **Atualização 0.5.3 — Fundação da multi-língua (Fase 0, Beta 0.7):** o jogo agora tem 3 arquivos de tradução (`src/data/i18n/pt-BR.json`, `en.json`, `es.json`), todos com as mesmas 22 chaves. `en.json` e `es.json` nasceram como cópias do pt-BR (valores em português) e só serão traduzidos nas Fases 2 (EN) e 3 (ES). O carregador (`src/core/i18n.ts`) escolhe o idioma ativo com fallback `idioma ativo → pt-BR → chave`, suporta plural (`one`/`other`) e o `npm test` inclui um teste de paridade que falha se EN/ES tiverem chave a mais, a menos ou placeholder diferente do pt-BR. O idioma é guardado no save (versão 3; saves antigos sem o campo assumem pt-BR) e numa preferência do navegador; na primeira abertura, sem escolha salva, ele é detectado por `navigator.language` (pt-* → pt-BR, es-* → es, resto → en). O seletor de Ajustes tem as 3 opções e trocar o idioma re-renderiza o jogo e re-traduz as notificações antigas (que já eram chave + parâmetros). Números, datas e horas usam o idioma ativo (`locale()`); `shortGold` segue o separador de cada idioma. Nenhum texto visível em pt-BR mudou nesta fase; cartas e o parser de efeitos não foram tocados.
>
> **Decisões (Fase 0):** as siglas do jogo são mantidas nos 3 idiomas (HP, Mana, XP, ATK, PMG, Selos) e os sufixos de `shortGold` (k/M) também. **Decidido com o Pablo (07/12/2026):** "Ouro" traduz para Gold (EN) / Oro (ES) — decisão de produto; a tradução vale nas Fases 2 (EN) e 3 (ES).
>
> **Atualização 0.5.5 — UI + core + dinâmicos (Fase 1, Beta 0.7):** 317 chaves novas nos 3 arquivos de tradução (22 → 339 chaves): 242 de UI (`src/ui/views.ts`, `src/ui/ifa.ts`, `src/main.ts` — telas, navegação, botões, filtros, estatísticas, modais, arena, toasts e `confirm()`), 64 de core (`src/core/rules.ts`, `combat.ts`, `guild.ts`, `work.ts`, `monsters.ts`, `save.ts`, `lineage.ts` — erros, bloqueios de caça/trabalho/viagem, log e resumos de combate com placeholders nomeados, linhas de eventos de trabalho) e 11 da Carteira (`wallet.*`). Cada linha de log de combate virou uma chave com placeholders (`{turn}`, `{name}`, `{card}`, `{damage}`), sem concatenação de pedaços; o aviso longo de Mana do IFA virou uma frase inteira com placeholders. **Fase 1b — Carteira:** `addGold()` agora aceita `{ key, params }` em vez de rótulo livre; a transação guarda `key` + `params` e o modal re-traduz na exibição (`t(x.key, x.params)`); `save.ts` migra transações antigas mapeando os rótulos PT conhecidos para as chaves novas (11 padrões) e o que não mapear fica como texto legado. `en.json`/`es.json` receberam as 317 chaves com valores em português (tradução só nas Fases 2 e 3); o teste de paridade continua passando. **Não foram tocados:** cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, valores de dados usados em comparações/filtros/saves (rank, categoria, cidade, nomes de monstros/itens — esses vão para a Fase 4) e `LOG_images.txt` (sem alteração de arte nesta fase). **Verificação:** render das telas principais em pt-BR comparado byte a byte com a `main` (f7ce090) — idêntico após normalizar datas e UUIDs; `npm test` 67 passando (4 testes novos da migração do extrato em `src/core/save.test.ts`); `npm run build` OK.
>
> **Atualização 0.5.6 — English (Fase 2, Beta 0.7):** as 339 chaves do `en.json` traduzidas para English (22 originais + 317 da Fase 1). "Ouro" → Gold (decisão do Pablo, 07/12/2026); siglas HP/Mana/XP/ATK/PMG/Selos mantidas; nomes próprios de lugar (Verena, Kaelis, Zarik) e de jogador/personagem não traduzidos. Todos os placeholders (`{turn}`, `{name}`, `{card}`, `{damage}` etc.) permanecem idênticos aos do pt-BR — o teste de paridade continua passando. O texto mais longo em EN (aviso de Mana do IFA, 170 caracteres) é mais curto que o PT (179); nenhum texto estourou o layout na verificação por render. **Não foram mexidos:** `pt-BR.json`, `es.json` (espanhol é a Fase 3), cartas, o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte nesta fase). **Testes:** o teste da Fase 0 que esperava o valor em PT no idioma EN foi corrigido para o valor em inglês, e 2 testes novos de regressão da tradução foram adicionados (`src/core/i18n.test.ts`); playthrough em EN por render (`src/core/en-playthrough.test.ts`, 5 testes: todas as telas, criação, carteira, notificações, ajustes, caça, trabalho, Guilda, extrato e backup); `npm test` 74 passando; `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução); recomenda-se confirmar o jogo em inglês no ar antes do merge.
>
> **Pendente encontrado no playthrough em EN (fora do escopo da Fase 2):** textos que a Fase 1 não extraiu para chaves e por isso continuam em PT mesmo com o jogo em EN — título fixo "Atributos" (`src/ui/views.ts:116`), opções de sexo Masculino/Feminino/Outros, chips "{gold} Ouro" dos contratos e rótulos "Selos" soltos nas telas; categorias de notificação (`NoticeCategory`) também são valores em PT. Corrigir exige novas chaves (Fase 1 — follow-up). Conteúdo de dados (nomes de monstros/itens, descrições da Deusa, nomes de contratos/categorias) fica para a Fase 4, e nomes de cartas para a Fase 5. Formas de plural `.one`/`.other` não foram criadas: exigiriam chaves novas nos 3 arquivos (inclusive `pt-BR.json`); "1 free points" / "Victory in 1 turns" ficam como casos-limite até essa decisão.
>
> **Atualização 0.5.7 — Follow-up da Fase 2 (Beta 0.7):** as lacunas acima foram corrigidas na mesma branch `i18n/fase-2-english` (07/12/2026), com 23 chaves novas nos 3 arquivos (339 → 362): `ui.attr.title` ("Atributos"), `ui.create.sex.male/female/other` (o valor guardado no save segue o canônico em PT — "Masculino"/"Feminino"/"Outros" — e só a exibição traduz, inclusive na tela do Herói), chips de contrato/inventário/oficina com `ui.currency.gold`, rótulos "Selos" com `ui.currency.seals` ("Selos" mantido em EN, como PMG, por decisão do Pablo), filtro de notificações por id neutro (`all`/`work`/`guild`/`character`/`system` — os valores `NoticeCategory` em PT nunca mais aparecem no HTML; os rótulos já usavam `ui.notices.cat_*`), literais da varredura nova (`ui.hunt.level` reutilizado no "Nv." das cartas, `ui.hunt.level_range`, `ui.hero.age_years`/`ui.hero.lived_years`, `ui.hero.effect_until`, `ui.life.days`, `ui.ifa.cycle_count`, `ui.card.cost_mana` no título do custo e `ui.create.heir_*` nos benefícios do herdeiro) e plural `.one`/`.other` (`ui.attr.free_points`, `core.combat.victory_summary`, `level.up`, `core.error.contract_limit`, com `count` passado nos call sites de `src/core/combat.ts`, `rules.ts` e `guild.ts`). `pt-BR.json` continua idêntico (o diff só adiciona chaves); `es.json` recebeu as 23 chaves com valores em PT como placeholder para a Fase 3. **Não foram mexidos:** cartas, o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, títulos de herdeiro guardados ("Filho/Filha de Nome", atributo do personagem, como nome) e `LOG_images.txt` (sem alteração de arte). **Testes:** playthrough em EN por render atualizado (`src/core/en-playthrough.test.ts`, 7 testes) e 5 testes novos de plural/tradução (`src/core/i18n.test.ts`); `npm test` 81 passando; `npm run build` OK. Sem PR e sem merge — aguardando aprovação do Pablo.
>
> **Atualização 0.5.8 — Español (Fase 3, Beta 0.7):** as 362 chaves do `es.json` traduzidas para Español (23 originais + 317 da Fase 1 + 23 do follow-up da Fase 2). "Ouro" → Oro (decisão do Pablo, 07/12/2026); siglas HP/Mana/XP/ATK/PMG/Selos mantidas; nomes próprios de lugar (Verena, Kaelis, Zarik) e de jogador/personagem não traduzidos. "Guilda" traduz para Gremio em todas as chaves (navegação, telas, erros, notificações); `ui.create.sex` = "Género", opções Masculino/Femenino/Otro (o valor guardado no save segue o canônico em PT); `ui.avatar.avatar_02` = "Aventurera"; `ui.guild.scrolls` = "Mostrador de Sellos"; título do herdeiro segue "Hijo/Hija de {name}" (atributo guardado em PT, como nome). Plural `.one`/`.other` com concordância em espanhol ("1 punto libre" / "2 puntos libres", "Victoria en 1 turno" / "Victoria en 4 turnos", "Límite de 1 contrato activo"). Todos os placeholders permanecem idênticos aos do pt-BR — o teste de paridade continua passando. 56 valores são legitimamente idênticos ao PT (cognatos: "Ataque", "Deck", "Ajustes", "Mercado", "Registro", "Nv. {level}" etc.). O texto mais longo em ES (aviso de Mana do IFA, 194 caracteres) é mais longo que o PT (179) — confirmar o layout no playthrough no navegador. **Não foram mexidos:** `pt-BR.json`, `en.json`, cartas, o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte nesta fase). **Testes:** 4 testes novos de regressão da tradução em ES (`src/core/i18n.test.ts` — "Ouro" → Oro, plural e concordância); playthrough em ES por render (`src/core/es-playthrough.test.ts`, 7 testes: todas as telas, criação, carteira, notificações, ajustes, caça, trabalho, Guilda, extrato e backup); `npm test` 92 passando; `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução); recomenda-se confirmar o jogo em espanhol no ar antes do merge. Sem PR e sem merge — o merge será feito pelo agente principal junto com a PR #3 (Fase 2), por decisão do Pablo.
>
> **Atualização 0.5.9 — IDs estáveis + save v4 (Fase 4, lote 1, Beta 0.7):** 183 chaves `data.*` novas nos 3 arquivos de tradução (362 → 545 chaves por arquivo), todas com valores em PT por enquanto — a tradução dos valores vem nos lotes 3 a 6 da Fase 4. Cobertura: monstros (34), itens (55), regiões (9), cidades (desc/taverna/hospedaria), contratos, profissões (5), eventos de trabalho (2 ruins + 1 bom por profissão), receitas, pergaminhos, benefícios de promoção, títulos de rank, classes, bênçãos da Deusa e categorias de item/contrato. **IDs estáveis:** o ID é o `slug()` do nome canônico em PT (`slime_azul`, `gel_de_slime`, `flores`); os IDs que já existiam foram mantidos (contrato, região, pergaminho, classe, bênção, cidade); há teste de unicidade de slug para os dados futuros. Novo helper fino `src/core/data-names.ts` (`monsterName(id)`, `itemName(id)`, `regionName`, `professionName`, `contractName`, `eventName`, `cityDesc`/`cityTavern`/`cityInn`, `goddessName`/`goddessDescription`, `classLabel`, `rankTitleName`, `statLabel`, `promotionBenefit`, `scrollLabel`, `recipeText`, `effectName`, `heirDisplayTitle`) delegando para `t()`, e resolvedor central `resolveParams()` que traduz os parâmetros de notificação/transação só na renderização. **Core com IDs, não nomes:** `findMonsterById`, `countItem(id)`, `craft(c, recipeId)`, `startWork(c, professionId)`; os `data-*` do HTML carregam IDs; arte e classe CSS derivam do ID (`.item.drops`, antes `.item.drops_de_monstros`). **Save v4:** `ItemStack` agora é `{ id, category, quantity, value }` (sem `name`); `Profession`/`NoticeCategory`/categoria de item são IDs neutros (`flores`, `work`, `coletaveis`); `ActiveEffect`/`Buff.name` virou `effectId`; o stat `'Sorte'` virou `'luck'` interno; o título de herdeiro não é mais guardado — é gerado na exibição a partir de `{ heirSex, heirAncestor }` (`data.heir_title.*`: "Filho/Filha/Cria de {name}"); a sentinela de Rank `"Sem registro"` foi mantida. **Decisão do Pablo (07/12/2026): quebrar o save é aceitável** — o jogo é um beta em que só ele joga para testar, então o benefício da tradução compensa. Consequência: save de versão anterior é incompatível e o jogo começa do zero; `loadSave()` guarda um backup do save bruto antes de descartá-lo (`brave-isekai-save-v2-backup`) e `migrate()` lança `core.error.bad_save`. Não há migração v3→v4 com preservação, nem itens `legacy_*`, nem mapeamento PT→ID em saves antigos. Corrigido o bug latente de `save.ts`: `loadSave()` fazia backup quando `version !== 3` — com a v4 todo load sobrescreveria o backup; agora a condição é `!== CURRENT_VERSION`. **Não foram mexidos:** cartas, o parser de efeitos (`src/core/effects.ts`), nenhuma chave existente foi renomeada e nenhum valor existente dos 3 JSONs mudou; `LOG_images.txt` não foi tocado (sem alteração de arte). **Testes:** 113 passando (92 anteriores + 21 líquidos: 13 novos em `src/core/data-names.test.ts` — unicidade de slug, helpers/resolvedor, save v4, identidade de render — e 12 novos em `src/core/save.test.ts`, reescrito para o save v4, substituindo os 4 da migração da Fase 1b, que não existe mais); `npm run build` OK. **Verificação por render:** as 8 telas principais + modais de Carteira/Notificações + resumo e log de combate renderizados nos 3 idiomas e comparados com a `main` 77353ca7 — texto visível idêntico em pt-BR, EN e ES; só mudam os `data-*` (agora com IDs) e a classe CSS `.item.drops`, que não aparecem para o jogador. **Fica para o lote 2:** categorias e enums de exibição por chave (`categoryOf`, `rankTitle`, `CLASS_LABELS`, `GODDESS`, `activityKey`); lotes 3 a 6 traduzem os valores `data.*` em EN e ES. PR #6 aberta e merged na `main` (merge 8b66fcc), por decisão do Pablo.
>
> **Atualização 0.6.0 — Categorias e enums de exibição (Fase 4, lote 2, Beta 0.7):** 21 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova: categorias de item (`data.item_category.*`: Coletáveis/Drops de Monstros/Fabricados → Collectibles/Monster Drops/Crafted · Coleccionables/Botines de Monstruos/Fabricados), categorias de contrato (`data.contract_category.*`: Subjugação/Suprimentos/Duelo & Escolta/Caçada de Elite → Subjugation/Supplies/Duel & Escort/Elite Hunt · Subyugación/Suministros/Duelo y Escolta/Caza de Élite), títulos de rank (`data.rank_title.*`: Lenda Viva/Mestre de Armas/Veterano → Living Legend/Weapons Master/Veteran · Leyenda Viva/Maestro de Armas/Veterano), classes (`data.class.*`: Mágica/Física/Renegada/Abençoada → Magic/Physical/Renegade/Blessed · Mágica/Física/Renegada/Bendecida), bênçãos da Deusa (`data.goddess.*.name/.description`: "A Riqueza"/"O Poder Divino"/"O Trabalhador" → Wealth/Divine Power/The Worker · La Riqueza/El Poder Divino/El Trabajador; nas descrições, "ouro em contratos da Guilda" → "gold from Guild contracts" / "oro en contratos del Gremio") e stat Sorte (`data.stat.luck` → Luck / Suerte). 5 valores em ES são cognatos legítimos, idênticos ao PT (Fabricados, Veterano, Mágica, Física, Renegada). A fiação por chave já existia desde o lote 1: `categoryOf()` devolve ID neutro (`subjugacao`/`suprimentos`/`duelo_escolta`/`cacada_elite`), `rankTitle()` usa `rankTitleName`, `classLabel`/`goddessName`/`goddessDescription`/`itemCategoryLabel`/`contractCategoryLabel`/`statLabel` em `src/core/data-names.ts`, `activityKey()` devolve `work:<id da profissão>` e as chaves `ui.ifa.activity.*` já estavam traduzidas desde as Fases 2/3. A classe CSS do medalhão do item deriva do ID neutro da categoria (`src/ui/views.ts:140`, `src/style.css:132` — `.item.drops`, já corrigido no lote 1): o medalhão colorido não some em EN/ES. **Não foram mexidos:** `pt-BR.json` (idêntico), nenhuma chave existente foi renomeada, cartas, o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte). As demais chaves `data.*` (162 em EN; 167 em ES — 162 ainda em PT e 5 cognatos legítimos já traduzidos, só com a mesma grafia que o PT) ainda não foram traduzidas — são os lotes 3 a 6. **Testes:** 117 passando (113 anteriores + 4 novos: 2 de regressão da tradução em `src/core/data-names.test.ts` e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — inventário com as 3 categorias e classe CSS por ID, criação com classes e bênçãos, ficha com título de rank e "+5 Luck"/"+5 Suerte", mural com categorias de contrato); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` 5299e08 na branch `i18n/fase-4-lote-2-categorias-r2` (a `main` avançou com o banner `IMG_BANNER_SUMMON`, GDD 0.5.10); PR #8 aberta e merged na `main` (merge 01ccfd3), por decisão do Pablo. **Fica para o lote 3:** monstros, regiões e cidades (`data.monster.*`, `data.region.*`, `data.city.*`) em EN e ES.
>
> **Atualização 0.6.1 — Monstros, regiões e cidades (Fase 4, lote 3, Beta 0.7):** 52 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova: monstros (`data.monster.*`, 34: 27 de região + 4 examinadores + 3 duelistas), regiões (`data.region.*`, 9) e cidades (`data.city.*`, 9: descrição, taverna e hospedaria das 3 cidades). Exemplos: "Slime Azul" → Blue Slime / Slime Azul; "Hidra Criogênica" → Cryogenic Hydra / Hidra Criogénica; "Ignis, Dragão Imperador" → Ignis, Emperor Dragon / Ignis, Dragón Emperador (chefes traduzem como o resto, plano § 7); "O Javali Dourado" → The Golden Boar / El Jabalí Dorado; "Descanso da Lua" → Moon's Rest / Descanso de la Luna. **Nomes próprios de cidade não traduzem** (Verena, Kaelis, Zarik). **Regiões em EN:** os IDs das regiões carregam os nomes originais em inglês (ex.: `submap_02_whisper_woods`, `submap_07_crimson_ashlands`), e o EN usa esses nomes, dos quais os nomes em PT são traduções — algumas livres ("Bosque das Sombras" ← Whisper Woods; "Planície de Cinzas" ← Crimson Ashlands); em ES traduz-se o PT ("Bosque de las Sombras", "Llanura de Cenizas"). "Slime", "Goblin", "Treant", "Wyvern" e "Yeti" ficam nos 3 idiomas (termos consagrados); 12 valores em ES são cognatos legítimos, idênticos ao PT (Torre Azul, Brasa Viva, Bandido Renegado, Grifo Real, Lobo Invernal, Quimera Ígnea, Salamandra Gigante, Slime Azul, Wyvern Glacial, Campos Esmeralda, Mina Cristalina, Examinador de Kaelis). A fiação por chave já existia desde o lote 1 (`monsterName`, `regionName`, `cityDesc`/`cityTavern`/`cityInn` em `src/core/data-names.ts`; `resolveParams` resolve o oponente do exame e o monstro da transação de vitória): nomes de monstro traduzem na caça, no log e no resumo de combate, nas notificações, no exame e na arena (examinadores/duelistas). A arte dos monstros usa o slug do nome em PT e não muda. **Não foram mexidos:** `pt-BR.json` (idêntico), nenhuma chave existente foi renomeada, cartas, o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte). As demais chaves `data.*` (110) continuam em PT — são os lotes 4 a 6. **Testes:** 122 passando (117 anteriores + 5 novos: 3 de regressão da tradução em `src/core/data-names.test.ts` e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — caça com regiões/monstros, cidade com desc/taverna/hospedaria, log de combate, texto do exame e extrato da vitória); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` 01ccfd3 na branch `i18n/fase-4-lote-3-monstros-regioes-cidades-r2` (a `main` avançou com o merge do lote 2, PR #8); PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. **Fica para o lote 4:** itens, receitas e pergaminhos (`data.item.*`, textos de receita, rótulos de pergaminho) em EN e ES.

> **Atualização 0.6.2 — Itens, receitas e pergaminhos (Fase 4, lote 4, Beta 0.7):** 64 chaves `data.*` traduzidas em EN/ES: itens (`data.item.*`, 55 nomes: 27 drops de monstro, 15 de trabalho, 10 receitas e 3 pergaminhos), textos de receita (`data.recipe.*`, 6: 4 textos literais de comida e 2 templates gerados — talismã e pacote) e rótulos de pergaminho (`data.scroll.*.label`, 3). Exemplos: "Gel de Slime" → Slime Gel / Gel de Slime; "Minério de Mitril" → Mithril Ore / Mineral de Mitril; "Pão de Viagem" → Travel Bread / Pan de Viaje; "Talismã da Fortuna" → Talisman of Fortune / Talismán de la Fortuna; "Pacote Comercial de Verena" → Verena Trade Package / Paquete Comercial de Verena; "Recupera 20% do HP." → Restores 20% of HP. / Recupera un 20% del HP.; "Mercadoria de alto valor (220 Ouro)." → High-value merchandise (220 Gold). / Mercancía de alto valor (220 Oro).; "+3% ATK por 60 min" → +3% ATK for 60 min / +3% ATK por 60 min. "Ouro" → Gold / Oro; siglas HP/Mana/XP/ATK/PMG/Selos mantidas; "Slime", "Wyvern", "Yeti" e "Mitril" (ES) ficam; 12 valores em ES são cognatos legítimos, idênticos ao PT (Escama de Wyvern, Escama Ígnea, Fragmento Rúnico, Garra de Yeti, Gel de Slime, Núcleo de Mitril, Pluma de Grifo, Seda Ignífuga e os rótulos/templates "+3% ATK por 60 min", "+2% XP por 120 min", "+{value}{suffix} {stat} por {minutes} min.", " de"). **1 chave nova nos 3 arquivos** (545 → 546 por arquivo): `data.recipe.talisman_luck_suffix` — o sufixo " de" do talismã de Sorte era um literal em PT no código (`src/core/rules.ts:154`); em EN não há preposição ("+5 Luck for 30 min."), em ES há ("+5 de Suerte por 30 min."). **Correção encontrada neste lote:** o texto da receita (`Recipe.text`) era resolvido no construtor, no import do módulo — sempre em pt-BR, antes do `initLanguage` — e a troca de idioma no jogo só redesenha a tela, sem recarregar a página, então traduzir os JSONs sozinho não mudaria nada visível na Oficina; o texto passou a ser um `get text()` que resolve no idioma ativo a cada leitura (`src/core/rules.ts`, construtores `food`/`talisman`/`pack`). A fiação por chave já existia desde o lote 1 (`itemName`, `recipeText`, `scrollLabel`, `effectName` em `src/core/data-names.ts`; `resolveParams` resolve `recipe`/`item`/`effect`): itens traduzem no inventário, na Oficina (nome, texto e ingredientes), no Balcão de Selos, na ficha (efeito ativo) e no extrato da Carteira (fabricar/vender). **Não foram mexidos:** nenhuma chave existente foi renomeada, cartas, o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte); o `pt-BR.json` só ganhou a chave nova (nenhum valor existente mudou). As demais chaves `data.*` (46) continuam em PT — são os lotes 5 e 6. **Testes:** 129 passando (122 anteriores + 7 novos: 5 de regressão da tradução em `src/core/data-names.test.ts` — varredura das 65 chaves do lote, nomes, textos de receita por idioma, rótulos e `resolveParams` — e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — inventário, Oficina, Balcão de Selos, fabricar/usar/vender e extrato; a checagem de "Ouro" ausente agora inclui a tela de cidade, e o teste de identidade do lote 1 foi atualizado para lotes 5–6, com a contagem `data.*` em 184); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` 2bb29fe na branch `i18n/fase-4-lote-4-itens-receitas-pergaminhos-r2` (a `main` avançou com o merge do lote 3, PR #9); PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. **Fica para o lote 5:** contratos, profissões e eventos (`data.contract.*`, `data.profession.*`, `data.event.*`, benefícios de promoção) em EN e ES, com os parâmetros de notificação/carteira resolvidos por ID.

> **Atualização 0.6.3 — Contratos, profissões e eventos (Fase 4, lote 5, Beta 0.7):** 41 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova: contratos (`data.contract.*`, 15), profissões (`data.profession.*`, 5), eventos de trabalho (`data.event.*`, 15: 10 ruins + 5 bons) e benefícios de promoção (`data.promotion.*.benefit`, 6). Exemplos: "Praga nos Campos" → Plague in the Fields / Plaga en los Campos; "O Flagelo de Drakkar" → The Scourge of Drakkar / El Azote de Drakkar; "Procurado: Salteadores" → Wanted: Raiders / Se busca: Salteadores; "Minérios" → Ores / Minerales; "Lenhador" → Lumberjack / Leñador; "Desmoronamento Leve" → Minor Collapse / Derrumbe Leve; "Broto Raro" → Rare Sprout / Brote Raro; "5% de desconto na Taverna e Hospedaria" → 5% discount at the Tavern and Inn / 5% de descuento en la Taberna y el Hospedaje; "3º contrato simultâneo" → 3rd simultaneous contract / 3.er contrato simultáneo. "Ouro" → Gold / Oro; siglas HP/Mana/XP/ATK/PMG/Selos mantidas; nomes próprios de cidade (Verena, Kaelis, Zarik) não traduzem. 5 valores em ES são cognatos legítimos, idênticos ao PT (Flores, Agricultura, Fardo Intacto, "Contratos de Kaelis", "+10% de PMG"). **Correção encontrada neste lote:** os parâmetros de notificação/carteira do trabalho ainda guardavam texto já resolvido — `work.event` guardava a linha do evento ("Desmoronamento Leve: -7% HP, -8 Mana") e `work.completed/stopped/exhausted` guardavam o resumo de eventos — então a notificação antiga não se re-traduzia ao trocar de idioma (plano § 3.5); agora `progressWork` guarda o ID do evento e `finishWork` guarda a lista de IDs separados por vírgula, e `resolveParams` (`src/core/data-names.ts`) resolve `event` (a linha com os efeitos, via `eventLine`) e `events` (o resumo, via `summarizeEvents`) na renderização, no idioma ativo; texto legado (resumo já resolvido) passa direto, sem tentar re-traduzir. O bloco de detalhes da notificação (`src/ui/views.ts:231`) também passou a usar `resolveParams` — antes recebia os parâmetros crus e mostraria os IDs. A fiação por chave já existia desde o lote 1 (`contractName`, `professionName`, `eventName`, `promotionBenefit` em `src/core/data-names.ts`; `resolveParams` resolve `contract`/`profession`/`target`): contratos traduzem no mural (nome, alvo e categoria), no exame (oponente e benefício) e no extrato da Carteira (aceitar/entregar), e profissões/eventos traduzem na tela de trabalho, no balão do IFA, nas notificações e no resumo. **Não foram mexidos:** `pt-BR.json` (idêntico), nenhuma chave existente foi renomeada, cartas, o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte). As demais chaves `data.*` (5) continuam em PT — são o lote 6 (3 títulos de herdeiro; as siglas ATK/XP são idênticas nos 3 idiomas por natureza). Nenhum nome ficou sem tradução segura neste lote (nada pendente de decisão). **Testes:** 138 passando (129 anteriores + 9 novos: 3 de regressão da tradução em `src/core/data-names.test.ts` — varredura das 41 chaves do lote, valores em EN/ES e `resolveParams` para contrato/profissão/evento/resumo, com legado — 1 atualizado em `src/core/rules.test.ts` — o parâmetro `event` agora guarda o ID — e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — mural, exame, tela de trabalho, aceitar/entregar contrato com extrato e notificações, mini evento com notificação e resumo; o teste de identidade do lote 1 foi atualizado para o lote 6, com a contagem `data.*` em 184); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` a831f77 na branch `i18n/fase-4-lote-5-contratos-profissoes-eventos-r2` (a `main` avançou com o merge do lote 4, PR #10); PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. **Fica para o lote 6:** títulos de herdeiro (`data.heir_title.*`, 3) em EN e ES, com varredura final por vazamento de PT em EN/ES e playthrough completo nas 3 línguas.

> **Atualização 0.6.4 — Títulos de herdeiro, Deusa e polimento final (Fase 4, lote 6, Beta 0.7):** 3 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova: títulos de herdeiro (`data.heir_title.*` — "Filho de {name}" → Son of {name} / Hijo de {name}; "Filha de {name}" → Daughter of {name} / Hija de {name}; "Cria de {name}" → Offspring of {name} / Cría de {name}). O título já era gerado na exibição desde o lote 1 (`heirDisplayTitle` em `src/core/data-names.ts`, a partir de `{ heirSex, heirAncestor }` guardados no save) — só os valores estavam em PT. **Correção encontrada neste lote:** `ui.create.heir_title` ainda citava "Filho/Filha" em EN ("Title \"Filho/Filha de {name}\"") — passou a "Title \"Son/Daughter of {name}\"" (em ES já estava "Título «Hijo/Hija de {name}»"). **Deusa, classes e títulos de rank re-confirmados** traduzidos em EN/ES (lote 2) — nomes e descrições das 3 bênçãos (`Wealth`/`Divine Power`/`The Worker` · `La Riqueza`/`El Poder Divino`/`El Trabajador`), 4 classes (`Magic`/`Physical`/`Renegade`/`Blessed` · `Mágica`/`Física`/`Renegada`/`Bendecida`) e títulos de rank (`Living Legend`/`Weapons Master`/`Veteran` · `Leyenda Viva`/`Maestro de Armas`/`Veterano`) — re-verificados por chave e por render na ficha, na criação e no Livro dos Heróis. **Siglas ATK/XP confirmadas neutras** nos 3 idiomas (`data.stat.atk`/`xp` = "ATK"/"XP" em pt-BR, EN e ES, por natureza — deixadas como estão). **Varredura final por vazamento de PT:** todas as 546 chaves de EN e ES foram varridas por marcadores exclusivos de PT (palavras e grafias que só existem em PT — "Filho", "Ouro", "Guilda", "não", "ão", "ç", "nh", "lh", "do/da/em/na/um/com/seu/mais/quando/hoje" etc., com bordas Unicode `\p{L}` porque no JS o `\b` casa dentro de "daño"/"Caída") — **0 vazamentos**. Em EN, as únicas chaves `data.*` idênticas ao PT são as siglas ATK/XP; em ES, 36 valores idênticos ao PT, todos cognatos legítimos verificados um a um (ex.: "Torre Azul", "Brasa Viva", "Campos Esmeralda", "Slime Azul", "Flores", "Veterano", "+10% de PMG", "+3% ATK por 60 min"). Nenhum nome ficou sem tradução segura (nada pendente de decisão). **Não foram mexidos:** `pt-BR.json` (idêntico), nenhuma chave existente foi renomeada, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`) e `LOG_images.txt` (sem alteração de arte). **Testes:** 152 passando (138 anteriores + 14 novos: 6 de regressão em `src/core/data-names.test.ts` — título de herdeiro nos 3 idiomas, `ui.create.heir_title`, re-confirmação de Deusa/classes/rank, siglas neutras e as 2 varreduras finais — 1 atualizado em `src/core/i18n.test.ts` — o benefício do herdeiro em EN citava "Filho/Filha" — e 4 de render em cada playthrough, `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — título de herdeiro na ficha, no Livro dos Heróis e na criação, troca de idioma no meio do jogo re-traduzindo o título e a notificação de herança, save v4 com herdeiro e re-confirmação de Deusa/classes/rank em tela); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` f553c34 na branch `i18n/fase-4-lote-6-titulos-deusa-polimento-r2` (a `main` avançou com o merge do lote 5, PR #11); PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. **Fase 4 fechada:** todos os 184 valores `data.*` estão traduzidos em EN/ES (salvo as siglas neutras ATK/XP e os 36 cognatos legítimos em ES); o conteúdo de dados não vaza mais PT em nenhum idioma. **Fica para a Fase 5:** cartas (`src/data/cards.json` — 195 nomes + 195 efeitos; o `id` da carta já é estável, mas o efeito é lido pelo parser de `src/core/effects.ts`).

> **Atualização 0.6.5 — Cartas (Fase 5, Beta 0.7):** 390 chaves `data.card.*` novas nos 3 arquivos de tradução (546 → 936 chaves por arquivo): nomes das 195 cartas (`data.card.<id>.name` — 45 mágicas + 45 físicas + 45 abençoadas + 45 renegadas + 15 básicas) e textos de exibição dos 195 efeitos (`data.card.<id>.effect`), traduzidos em EN/ES. Exemplos: "Golpe Básico" → Basic Strike / Golpe Básico; "Postura de Guarda" → Guard Stance / Postura de Guardia; "Cataclismo Supremo" → Supreme Cataclysm / Cataclismo Supremo; "Causa 35 + (Poder × 10) de dano físico simples." → "Deals 35 + (Power × 10) physical damage." / "Inflige 35 + (Poder × 10) de daño físico simple."; "Aplica Envenenamento (35/turno por 3 turnos, ignora defesa)." → "Applies Poison (35/turn for 3 turns, ignores defense)." / "Aplica Envenenamiento (35/turno por 3 turnos, ignora la defensa).". **Decisão da Fase 5 (opção (a) do plano de auditoria):** o `effect` de `src/data/cards.json` continua em PT e é o que o parser (`src/core/effects.ts`, regex em português) lê — traduzir o texto lido pelo parser quebraria o combate. A exibição usa um texto separado, por chave: novos helpers `cardName(id)` e `cardEffectText(id)` em `src/core/data-names.ts` (`t('data.card.<id>.name')` / `t('data.card.<id>.effect')`), usados em `gameCard` (`src/ui/views.ts:58`, deck e carta jogada na arena), nos slots de cartas equipadas do deck (`views.ts:132`) e no log de combate (`src/core/combat.ts` — o parâmetro `{card}` das 8 linhas de log passa a ser `cardName(card.id)`, no idioma ativo na hora da luta). **Não foram tocados:** `src/core/effects.ts` (o parser continua lendo PT — nenhuma linha alterada), `src/data/cards.json` (nomes e efeitos em PT intactos; o `id` já era estável), `cardKind` (`views.ts:51`, que classifica a carta pelo regex sobre o texto PT) e nenhuma chave existente foi renomeada; `pt-BR.json` só ganhou as 390 chaves novas com os valores PT idênticos aos de `cards.json`. Números idênticos nos 3 idiomas (separador de milhar `.` em PT/ES e `,` em EN; decimal `,` em PT/ES e `.` em EN — ex.: "1.040" → "1,040" / "1.040"; "Sorte × 0,35%" → "Luck × 0.35%" / "Suerte × 0,35%"); ordinal "1º turno" → "1st turn" / "1.er turno". **Correção encontrada neste lote:** o nome em ES de `reneg_42_abyssal_shroud` estava "Mortalha Abisal" (grafia PT, com "lh") — passou a "Mortaja Abisal"; a varredura final de PT o flagrou. **Varredura final por vazamento de PT:** as 936 chaves de EN e ES foram varridas — 0 vazamentos. Em EN, as únicas chaves `data.*` idênticas ao PT são as siglas ATK/XP e "Supernova" (mesma grafia nos dois idiomas); em ES, 74 valores idênticos ao PT, todos cognatos legítimos verificados um a um (36 anteriores + 37 nomes de carta, ex.: "Golpe Básico", "Nova Sagrada", "Escudo Sagrado", "Corte Pesado", "Miasma Pútrido"). Nenhum nome ficou sem tradução segura (nada pendente de decisão) e o display separado de efeitos foi implementado — não ficou pendente. **Sem alteração de arte** (`LOG_images.txt` não alterado). **Testes:** 160 passando (152 anteriores + 8 novos em `src/core/cards-i18n.test.ts` — chaves das 195 cartas nos 3 idiomas, pt-BR idêntico ao `cards.json`, números dos efeitos iguais nos 3 idiomas, nenhum efeito em EN/ES ficou em PT, helpers nos 3 idiomas, deck/arena/mão renderizados em EN/ES e combate funcionando com a exibição traduzida ligada; as 2 varreduras finais em `src/core/data-names.test.ts` foram atualizadas para 574 chaves `data.*` e para os novos cognatos); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` eced38f na branch `i18n/fase-5-cartas-r2` (merge do lote 6 via PR #12); PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. **Fase 5 fechada:** todo o conteúdo de dados e de cartas está traduzido em EN/ES. **Ficou para a Fase 6:** polimento e release (paridade final, playthrough final nas 3 línguas, `index.html`/`manifest` por idioma).

> **Atualização 0.6.6 — Polimento e release (Fase 6, Beta 0.7):** paridade final nos 3 arquivos de tradução (936 → 937 chaves por arquivo, com a chave nova abaixo): 0 chaves faltando, 0 sobrando e 0 placeholders divergentes entre `pt-BR.json`, `en.json` e `es.json` (574 chaves `data.*`); `pt-BR.json` idêntico ao de hoje, salvo a chave nova. **Varredura final por vazamento de PT:** as 937 chaves de EN e ES foram varridas por marcadores exclusivos de PT ("Ouro", "Guilda", "não", "ão", "ç", "nh", "lh", "do/da/em/na/um/com/seu/mais/quando/hoje" etc., com bordas Unicode `\p{L}`) — **0 vazamentos**. Em EN, os únicos 11 valores idênticos ao PT são o nome próprio ("Brave Isekai RPG"), templates sem texto ("T{turn}…", "{name}: {effects}", "+{amount} Mana"), "Drop"/"Deck"/"Rank" (mesma grafia em EN) e "Selos" (termo mantido por decisão do Pablo); em ES, 129 valores idênticos ao PT, todos cognatos legítimos verificados um a um (74 de `data.*` + 55 fora — ex.: "Atributos", "Derrota", "Mercado", "Poder", "Todas", "Sistema", "Contratos", "15 minutos", "Deck"). Nenhum valor vazio, salvo `data.recipe.talisman_luck_suffix` em EN (intencional: "+5 Luck", sem preposição). **Correção encontrada nesta fase:** o rótulo do seletor de idioma em Ajustes era um literal fixo em PT ("Idioma", `src/ui/views.ts:216`) — passou a usar a chave nova `ui.settings.language` ("Idioma" / "Language" / "Idioma"), nos 3 arquivos. **Playthrough final nas 3 línguas (por render):** criar personagem, deck, caça, trabalho, Guilda, carteira, notificações e backup — em pt-BR, EN e ES; troca de idioma no meio do jogo re-traduz cartas (nome e efeito), título de herdeiro, extrato da carteira e notificações (tudo guarda chave + parâmetros); reabertura com save v4 existente reabre no idioma salvo e re-traduz. O log de combate é renderizado na hora da luta (`t()` na criação): o registro de uma luta antiga não é re-traduzido — só lutas novas usam o idioma ativo (comportamento, não bug). **Versão e metadados:** o jogo passa a ser a **Beta 0.7** (`src/core/version.ts`, `index.html` — título "Brave Isekai RPG — Beta 0.7" — e `public/manifest.webmanifest` — nome "Brave Isekai RPG — Beta 0.7", corrigindo o "Beta 0.6.1" desatualizado do audit). `index.html` continua com `lang="pt-BR"` e meta description em PT no arquivo estático (idioma padrão/fallback); em tempo de execução o `render()` (`src/main.ts:39`) já atualizava `document.documentElement.lang` e a meta description (`t('ui.meta.description')`) para o idioma ativo — verificado nesta fase. O manifest é estático e fica com `lang: "pt-BR"` (não há manifest por idioma num PWA estático). **Aviso de nova versão:** o mecanismo já existia e foi confirmado — `milestones()` (`src/core/events.ts`) gera a notificação `system.updated` quando `seenVersion !== VERSION`, e o PWA aplica a nova versão sozinho quando o novo service worker assume (`src/main.ts`). **Errata (revisão 0.6.17):** o aviso só aparece para saves **v4** (criados já na Beta 0.7). Um save da Beta 0.6.6 é **v3**: `migrate()` o descarta (`bad_save`), `loadSave()` retorna null e o jogo começa do zero — o progresso **não** é mantido. O save bruto é guardado em `brave-isekai-save-v2-backup` antes do descarte. A afirmação anterior (um save da Beta 0.6.6 receberia "O jogo foi atualizado para a BETA 0.7. Seu progresso foi mantido.") estava errada. **Não foram mexidos:** `src/core/effects.ts` (parser continua lendo PT), `src/data/cards.json`, nenhuma chave existente foi renomeada e `LOG_images.txt` (sem alteração de arte). **Testes:** 175 passando (160 anteriores + 15 novos em `src/core/fase6.test.ts` — paridade final, allowlist completo de valores idênticos ao PT, varredura de marcadores, versão/metadados, aviso de nova versão, playthrough nas 3 línguas, entrega de contrato em EN/ES, troca de idioma e reabertura com save v4); `npm run build` OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). Rebase sobre a `main` 9e63879 na branch `i18n/fase-6-polimento-r2` (merge da Fase 5 via PR #13); PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. **Multi-língua fechada:** UI, core, dinâmicos, dados, cartas e release estão traduzidos em EN/ES e o jogo é a Beta 0.7. **Fica para depois do merge:** a refatoração do parser de efeitos para dados estruturados (opção (b) da Fase 5 — trabalho de programação, para a revisão do sistema de cartas, se o Pablo e o Claude decidirem) e o botão "Atualizar Agora" no aviso de versão (hoje o PWA atualiza sozinho e apenas avisa).

# Estado do Projeto (Atualização 0.6.17)

## **Já implementado (Beta 0.7)**

Criação de personagem e Bênção da Deusa, carteira, deck, combate automático, inventário, três cidades, Trabalho Idle, Guilda com contratos e exames, Oficina, notificações, estatísticas, idade e linhagem, backup (exportar e importar), temas temáticos (Renascimento, Caçador de Goblins e Aincrad), PWA, espaços de imagem e Indicador Flutuante de Atividade. Fundação da multi-língua (Fase 0): arquivos EN/ES criados, carregador com fallback, idioma no save, seletor em Ajustes e teste de paridade. Multi-língua Fase 1: UI, core e dinâmicos extraídos para chaves (317 novas) e extrato da Carteira com chave + parâmetros (Fase 1b). Multi-língua Fase 2: `en.json` traduzido para English (339 chaves; "Ouro" → Gold), com follow-up de 23 chaves novas (339 → 362) corrigindo as lacunas em PT achadas no playthrough em EN. Multi-língua Fase 3: `es.json` traduzido para Español (362 chaves; "Ouro" → Oro; "Guilda" → Gremio; plural `.one`/`.other` com concordância). Multi-língua Fase 4, lote 1: IDs estáveis + save v4 — 183 chaves `data.*` novas nos 3 arquivos (362 → 545, valores em PT por enquanto), core com IDs em vez de nomes, save v4 com save antigo incompatível (começa do zero, decisão do Pablo, 07/12/2026); nenhum texto visível muda nos 3 idiomas. Multi-língua Fase 4, lote 2: 21 chaves `data.*` de categorias e enums traduzidas em EN/ES (categorias de item/contrato, títulos de rank, classes, bênçãos da Deusa, stat Sorte); `pt-BR.json` idêntico. Multi-língua Fase 4, lote 3: 52 chaves `data.*` de monstros (34), regiões (9) e cidades (9) traduzidas em EN/ES; nomes próprios de cidade não traduzem; `pt-BR.json` idêntico. Multi-língua Fase 4, lote 4: 64 chaves `data.*` de itens (55 nomes), receitas (10 nomes + 4 textos de comida + 2 templates) e pergaminhos (3 rótulos) traduzidas em EN/ES, mais 1 chave nova (`data.recipe.talisman_luck_suffix`); o texto da receita passa a resolver no idioma ativo a cada leitura (antes era resolvido no import, sempre em PT). Multi-língua Fase 4, lote 5: 41 chaves `data.*` de contratos (15), profissões (5), eventos de trabalho (15) e benefícios de promoção (6) traduzidas em EN/ES; parâmetros de notificação/carteira do trabalho passam a guardar IDs (`event`, `events`) e a resolver na renderização; `pt-BR.json` idêntico. Multi-língua Fase 4, lote 6: títulos de herdeiro (`data.heir_title.*`, 3) traduzidos em EN/ES, Deusa/classes/rank re-confirmados, siglas ATK/XP neutras e varredura final sem vazamento de PT — **Fase 4 fechada** (184 valores `data.*` traduzidos; só as siglas neutras e 36 cognatos legítimos em ES ficam iguais ao PT). Multi-língua Fase 5: 390 chaves `data.card.*` novas nos 3 arquivos (546 → 936) — nomes (195) e textos de exibição dos efeitos (195) das cartas traduzidos em EN/ES; o parser continua lendo o `effect` em PT de `cards.json`, e a carta exibida usa `cardName`/`cardEffectText` no idioma ativo (deck, arena, mão e log de combate). **Fase 5 fechada.** Multi-língua Fase 6: paridade final (937 chaves por idioma, 0 divergências), varredura final sem vazamento de PT em EN/ES, playthrough final nas 3 línguas com troca de idioma no meio do jogo e reabertura com save v4, rótulo do seletor de idioma traduzido (nova chave `ui.settings.language`), `index.html`/`manifest` atualizados para a Beta 0.7 e aviso de nova versão (`system.updated`) confirmado — **multi-língua fechada**; o jogo passa a ser a **Beta 0.7**. Correção dos 56 achados da auditoria (revisão 0.6.17): Cataclismo Supremo com mana 1.000, curva de XP nova (~6 meses a 20 lutas/dia), Poder Divino 20% contra chefes, desconto de 5% documentado para os ranks E, D e C, 298 testes passando. Redesenho dos mini eventos de trabalho (revisão 0.6.18): postura ao iniciar (Cauteloso/Equilibrado/Ambicioso), trava de HP (não começa com HP ≤ 30% do máx; o trabalho encerra quando um evento deixa o HP ≤ 30%), eventos com escolha na volta (o trabalho pausa no evento, uma só notificação, 2 opções) e sem repetição do mesmo evento ruim em ciclos consecutivos; 23 chaves novas de i18n por idioma (969 → 992); 311 testes passando. Opção 2, Fase 0 — espécie e elemento nos monstros (revisão 0.6.19): os 27 monstros ganham espécie e elemento (fonte: Bestiário v1.2), exibidos na tela de Caçar como "Espécie · Elemento"; só dados + exibição, nenhum comportamento de combate muda; 19 chaves novas de i18n por idioma (992 → 1011); 314 testes passando. Opção 2, Fase 1 — Waifu como companheira (revisão 0.6.20): as 6 Waifus do catálogo viram companheiras de luta (não cartas), com passiva permanente, intervenção automática 1x por luta (HP < 30% ou turno 8) e afinidade 1–5 por vitória (valores de intervenção [PROV]); escolha/troca na ficha do herói, retratos 768x1024 das 6 entregues; sem quebra de save; 41 chaves novas de i18n por idioma (1011 → 1052); 345 testes passando. Opção 2, Fase 2 — Preparação de batalha (revisão 0.6.21): postura de batalha (Cauteloso/Equilibrado/Ambicioso) aplicada ao dano direto do jogador, reconhecimento do monstro na tela de Caçar (fraqueza elemental + tendência do deck) e 3 presets de deck; a intervenção da Waifu não segue a postura; sem quebra de save; 22 chaves novas de i18n por idioma (1052 → 1074); 360 testes passando. Opção 2, Fase 3 — Vantagem elemental e bônus contra espécie (revisão 0.6.22): as 195 cartas ganham elemento (Fogo 10, Água 6, Vento 8, Terra 7, Luz 45, Escuridão 32, Neutro 87) e o dano direto das cartas segue a vantagem ×1,15/×0,85 [PROV] contra o elemento do monstro; o parser reconhece o bônus "+X% de dano contra <espécie>" em 6 cartas (valores do catálogo v1.2); DoTs e a intervenção da Waifu não seguem a vantagem; elemento exibido na carta; sem quebra de save; sem chave nova de i18n (1074 por idioma); calibragem sem variação catastrófica (maior −11,5 p.p.); 378 testes passando. Opção 2, Fase 4 — Governança automática dos chefes e contratos por espécie/elemento (revisão 0.6.23): os 3 chefes usam a Governança 1x no turno 8, automaticamente (Minotauro — Colapso Sísmico, 730; Hidra — Dilúvio Glacial, 965 + −25% Poder/Resistência por 3 turnos; Ignis — Decreto do Imperador, 1300 + Queimadura Abissal 100/turno por 3 turnos; valores do catálogo v1.2, [PROV]); a postura do herói se aplica ao dano da Governança; contratos por espécie/elemento (Feras à Solta, Mortos que Andam, Maré Hostil, Filhos do Abismo) com `recordKill` casando por nome exato (preservado) ou por espécie/elemento; sem quebra de save; 12 chaves novas de i18n por idioma (1074 → 1086); 399 testes passando. **Opção 2 completa (Fases 0–4)** — pronta para revisão e merges juntos, em ordem. Redesign da Companheira (revisão 0.6.24): a escolha das 6 Waifus sai da ficha do Herói para uma aba própria no Deck (Cartas / Preparação / Companheira), o Herói mostra só a ativa em resumo (e nada sem nenhuma escolhida), com card compacto e passiva/intervenção separadas; sem mudança de mecânica; 6 chaves novas de i18n por idioma (1086 → 1092); testes e build a validar antes do merge (implementação via conector GitHub, sem clone). Ajustes da Companheira (revisão 0.6.25): botão Remover (`clearWaifu`, afinidade preservada) e classe no lugar do elemento nas Waifus (Elena Abençoada, Sylphie Mágica, Ignis-Lia Mágica, Morgana Renegada, Freya Abençoada, Kaelen Física — regra: só monstros e chefes têm elemento); +1 chave de i18n por idioma (1092 → 1093); testes e build a validar antes do merge (implementação via conector GitHub, sem clone). Batalha polida (revisão 0.6.26): Pular sai da arena (só Fugir + velocidade 2×), a companheira ganha chip permanente e destaque na intervenção, a carta jogada não mostra mais o rótulo `IMG_CARD_*`, e a arena ganha animações por passo e mini-log; sem mudança de combate, save ou curvas; saldo +4 chaves de i18n por idioma (1093 → 1097); testes e build a validar antes do merge (implementação via conector GitHub, sem clone). Ajustes da batalha (revisão 0.6.27): barreira visível com valor e efeito de quebra, crítico com efeito próprio, chip separando passiva de intervenção, Waifu entrando como carta jogada e tela só do Log; sem mudança de combate, save ou curvas; saldo +8 chaves de i18n por idioma (1097 → 1105); testes e build a validar antes do merge (implementação via conector GitHub, sem clone). Itens finais (revisão 0.6.29): as 58 últimas artes do LOG (55 itens, Kaelis, Zarik e o emblema da marca) — `LOG_images.txt` com 353 de 353 entregues, 0 pendentes; sem mudança de mecânica, save ou curvas; 424 testes passando (6 falhando, pré-existentes na main) e build OK; versão 0.6.30 pulada por colisão com a branch da luta contínua.
## **Pendente**

* Efeitos de cartas simplificados.
* Equilíbrio dos chefes: em simulação no mesmo nível, com deck automático, a Hidra Criogênica venceu quase sempre (0–2% de vitória do jogador), Ignis também (0–25%) e o Minotauro varia muito por classe (3–73%).
* Fuga geral pela Sorte.
* Botão "Atualizar Agora".
* Artes finais.
* Visão online (decisão do Pablo, 07/12/2026 — plano guardado por enquanto): jogo híbrido offline-first com sync anônimo via Cloudflare D1, sem conta, para contagem de heróis criados, presença online e ranking. Plano em `workspace/proactivity/brave-isekai-online-hibrido-plano.md` (fora do repo); sem implementação por enquanto.

## **Efeitos de cartas simplificados**

* `mage_36` funciona como barreira comum; `mage_41` não converte bloqueio em Mana.
* `mage_37` (bônus de fuga), `phys_31` e `bless_35` (redução de dano contínuo/maldição) aplicam só a barreira.
* Imunidades específicas valem contra qualquer efeito negativo; `reneg_30` não ignora imunidades.
* `reneg_38` aplica Sangramento ao ser jogada; `phys_34` recupera Mana sem exigir bloqueio de magia.
* Armadilha (`basic_13`): reduz o dano do inimigo no turno seguinte.

## **Limitações conhecidas (Beta 0.7)**

> **Limitação conhecida (Beta 0.7):** arquivos estáticos em pt-BR. O `index.html` fixa `lang="pt-BR"`, a meta description e o `<title>` em português, e o `manifest.webmanifest` também é estático (`lang: pt-BR`). Dentro do jogo o idioma é aplicado em tempo de execução: o `render()` (`src/main.ts`) atualiza `document.documentElement.lang` e a meta description (`ui.meta.description`, traduzida nos 3 idiomas) a cada troca de idioma — mas o título da aba e os metadados de PWA/compartilhamento permanecem em PT até que haja `index.html`/`manifest` por idioma. A chave `app.title` ("Brave Isekai RPG") foi removida dos dicionários por não ter uso em runtime (o título é nome próprio, igual nos 3 idiomas).
