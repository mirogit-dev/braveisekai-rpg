# Pendências e decisões — Beta 0.6.3 (GDD 0.3)

O GDD 0.3 consolida estes pontos; ao mudar um deles, atualizar os dois arquivos.

## Decididas pelo questionário (04/12/2026)
- HP/Mana no nível 100: Mágica 3.500/10.000; Física 10.000/3.500.
- Subir de nível restaura HP e Mana.
- Duração do Trabalho escolhida pelo jogador (15 min a 6 h).
- Contratos extras da Guilda mantidos.
- Idade, velhice e linhagem: implementados na Beta 0.5.

## Funções do GDD que ainda faltam
- Multi-língua: textos da interface e do extrato da carteira ainda não usam chaves de tradução. **Fase 0 (fundação) feita** na branch `i18n/fase-0-fundacao` (07/12/2026): `en.json`/`es.json` criados com as 22 chaves do pt-BR (valores ainda em português), carregador com fallback ativo → pt-BR → chave, idioma guardado no save (versão 3), seletor em Ajustes, números/datas/horas por `locale()` e teste de paridade. **Fase 1 feita** na branch `i18n/fase-1-ui-core` (07/12/2026): 317 chaves novas (242 UI, 64 core, 11 carteira; 22 → 339 chaves nos 3 arquivos, valores EN/ES ainda em português), UI/core/dinâmicos com `t()` e extrato da Carteira com chave + parâmetros e migração de transações antigas (Fase 1b). **Fase 2 feita** na branch `i18n/fase-2-english` (07/12/2026): `en.json` traduzido para English (339 chaves; "Ouro" → Gold; siglas mantidas; placeholders idênticos ao pt-BR; playthrough em EN por render, 74 testes passando). **Follow-up da Fase 2 (07/12/2026), mesma branch:** 23 chaves novas (339 → 362 nos 3 arquivos; `pt-BR.json` idêntico, só adições; `es.json` com valores em PT como placeholder para a Fase 3) corrigindo as lacunas em PT achadas no playthrough — título "Atributos" (`ui.attr.title`), opções de sexo (`ui.create.sex.*`, valor guardado segue o canônico em PT), chips de contrato/inventário/oficina com `ui.currency.gold`, rótulos "Selos" com `ui.currency.seals`, filtro de notificações por id neutro (rótulos já usavam `ui.notices.cat_*`), literais da varredura ("Nv.", "anos", "até", "{days} d", ciclo do IFA, benefícios do herdeiro) e plural `.one`/`.other` (`ui.attr.free_points`, `core.combat.victory_summary`, `level.up`, `core.error.contract_limit`). Playthrough em EN por render atualizado (81 testes passando). Sem PR e sem merge — aguardando aprovação do Pablo. Faltam as Fases 3 (ES), 4 (dados com migração de IDs) e 5 (cartas). **Decidido com o Pablo (07/12/2026):** "Ouro" traduz para Gold (EN) / Oro (ES); siglas HP/Mana/XP/ATK/PMG/Selos mantidas.
- Efeitos de cartas simplificados (lista abaixo).
- Balanceamento da progressão de 4 a 8 meses.
- Notificação de nova versão com botão "Atualizar Agora": hoje o PWA atualiza sozinho e apenas avisa.
- Artes finais.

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
