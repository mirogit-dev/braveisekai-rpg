# Pendências e decisões — Beta 0.6.3 (GDD 0.3)

O GDD 0.3 consolida estes pontos; ao mudar um deles, atualizar os dois arquivos.

## Decididas pelo questionário (04/12/2026)
- HP/Mana no nível 100: Mágica 3.500/10.000; Física 10.000/3.500.
- Subir de nível restaura HP e Mana.
- Duração do Trabalho escolhida pelo jogador (15 min a 6 h).
- Contratos extras da Guilda mantidos.
- Idade, velhice e linhagem: implementados na Beta 0.5.

## Funções do GDD que ainda faltam
- Multi-língua: textos da interface e do extrato da carteira ainda não usam chaves de tradução. **Fase 0 (fundação) feita** na branch `i18n/fase-0-fundacao` (07/12/2026): `en.json`/`es.json` criados com as 22 chaves do pt-BR (valores ainda em português), carregador com fallback ativo → pt-BR → chave, idioma guardado no save (versão 3), seletor em Ajustes, números/datas/horas por `locale()` e teste de paridade. **Fase 1 feita** na branch `i18n/fase-1-ui-core` (07/12/2026): 317 chaves novas (242 UI, 64 core, 11 carteira; 22 → 339 chaves nos 3 arquivos, valores EN/ES ainda em português), UI/core/dinâmicos com `t()` e extrato da Carteira com chave + parâmetros e migração de transações antigas (Fase 1b). **Fase 3 feita** na branch `i18n/fase-3-espanol` (07/12/2026), criada a partir da branch da Fase 2 (`i18n/fase-2-english`, head ba47c05): `es.json` traduzido para Español (362 chaves; "Ouro" → Oro; "Guilda" → Gremio; `ui.create.sex` = "Género"; plural `.one`/`.other` com concordância; placeholders idênticos ao pt-BR; playthrough em ES por render, 92 testes passando). Sem PR e sem merge — o merge será feito pelo agente principal junto com a PR #3 (Fase 2), por decisão do Pablo. **Fase 4, lote 1 feito** na branch `i18n/fase-4-lote-1-ids-migracao` (07/12/2026), a partir da `main` 77353ca7: IDs estáveis (slug do nome canônico em PT) + save v4, com 183 chaves `data.*` novas nos 3 arquivos (362 → 545, valores em PT por enquanto) e helper `src/core/data-names.ts` + `resolveParams()`. **Decisão do Pablo (07/12/2026): quebrar o save é aceitável** — save de versão anterior é incompatível e o jogo começa do zero (backup do save bruto é guardado antes de descartar); sem migração v3→v4, sem itens `legacy_*`. Faltam os lotes 2 a 6 da Fase 4 (categorias/enums por chave; tradução dos valores `data.*` em EN e ES) e a Fase 5 (cartas). **Decidido com o Pablo (07/12/2026):** "Ouro" traduz para Gold (EN) / Oro (ES); siglas HP/Mana/XP/ATK/PMG/Selos mantidas.
- Efeitos de cartas simplificados (lista abaixo).
- Balanceamento da progressão de 4 a 8 meses.
- Notificação de nova versão com botão "Atualizar Agora": hoje o PWA atualiza sozinho e apenas avisa.
- Artes finais.
- Troca de avatar (PREPARADA na branch `art/avatar-pacotes-nivel`, 07/12/2026, sem merge — usar depois da multi-língua e dos temas): função REUTILIZADA de `src/core/avatars.ts` (implementação de 9 avatares da branch `feature/troca-avatar-niveis`, estendida aos 31; módulo duplicado removido), com desbloqueio por nível em faixas uniformes de 10 (teto 100, L01 no Nv. 100) e 22 novas opções (M04–M10, F04–F10, N04–N10, L01) somando 31 avatares. Os arquivos de texto estão na branch; as 22 imagens WebP vão em zip separado para subir em `public/art/` na mesma branch. GDD 0.6.0 — **colisão:** a Fase 4, lote 2 (branch ainda não mergeada) e a branch `feature/troca-avatar-niveis` também usam 0.6.0; reconciliar no merge. Os avatares originais M01/F01/N01 seguem intocados e a criação continua só com os 3 iniciais.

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
