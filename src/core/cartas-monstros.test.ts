// Cartas de monstros (GDD 0.6.41): pool ponderado de 60 por espécie,
// acesso por gate, deck 14/6 ponderado, Pacto de Sangue, elemento herdado
// e valores reais contextuais (regra do Pablo: número final em primeiro
// plano, fórmula secundária — o exibido tem de bater com o frame).
import { describe, expect, it } from 'vitest';
import { MONSTER_CARDS, MONSTER_CARD_BY_ID, accessibleMonsterCards, monsterSpeciesDeck, nextLockedMonsterCards } from './monster-cards';
import { buildMonster, cardValues, makeFighter, playCard, scoutMonsterDeck, simulate, type Fighter } from './combat';
import { parseEffect } from './effects';
import { EXAMINERS, REGIONS, findMonsterById, type Monster } from './monsters';
import { ALL_CARDS } from './rules';
import { setLanguage, t } from './i18n';
import { arena, page, type Replay, type UiState } from '../ui/views';
import { createCharacter, addCardToDeck } from './rules';

const allMonsters: Monster[] = REGIONS.flatMap((r) => r.monsters);
const byId = (id: string) => findMonsterById(id).monster;
const card = (id: string) => MONSTER_CARD_BY_ID.get(id)!;
const dummy = (over: Partial<Fighter> = {}): Fighter => makeFighter({
  name: 'Alvo', hp: 100000, maxHp: 100000, mana: 10000, maxMana: 10000,
  power: 10, resistance: 10, luck: 0, deck: [], ...over,
});
const noCrit = () => 0.99;

describe('pool ponderado de 60 cartas', () => {
  it('60 cartas, 36 ataque / 24 suporte, sem genéricas e sem vazar para o herói', () => {
    expect(MONSTER_CARDS).toHaveLength(60);
    expect(MONSTER_CARDS.filter((c) => parseEffect(c).damage)).toHaveLength(36);
    expect(MONSTER_CARDS.filter((c) => !parseEffect(c).damage)).toHaveLength(24);
    expect(MONSTER_CARDS.every((c) => c.class === 'monster' && c.species && !c.element)).toBe(true);
    expect(new Set(MONSTER_CARDS.map((c) => c.id)).size).toBe(60);
    expect(ALL_CARDS.some((c) => c.id.startsWith('mon_'))).toBe(false);
  });

  it('divisão ponderada: piso 4 + extras por faixa', () => {
    const count = (sp: string) => MONSTER_CARDS.filter((c) => c.species === sp).length;
    expect(count('fera')).toBe(7);
    for (const sp of ['mitico', 'dragao', 'constructo']) expect(count(sp), sp).toBe(6);
    for (const sp of ['morto_vivo', 'harpia', 'demonio']) expect(count(sp), sp).toBe(5);
    for (const sp of ['slime', 'goblin', 'planta', 'elemental', 'humanoide_npc']) expect(count(sp), sp).toBe(4);
  });

  it('toda carta tem nome/efeito nos 3 idiomas e custo dentro do teto do usuário mais fraco', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      for (const c of MONSTER_CARDS) {
        expect(t(`data.monster_card.${c.id}.name`), c.id).not.toContain('data.monster_card');
        expect(t(`data.monster_card.${c.id}.effect`), c.id).not.toContain('data.monster_card');
      }
    }
    setLanguage('pt-BR');
    for (const c of MONSTER_CARDS) {
      const users = allMonsters.filter((m) => m.species === c.species && m.level >= c.level);
      expect(users.length, c.id).toBeGreaterThan(0);
      const weakest = Math.min(...users.map((m) => m.level));
      expect(c.mana, c.id).toBeLessThanOrEqual(40 + weakest * 7);
    }
  });
});

describe('acesso por espécie + gate', () => {
  it('estreia vê 3 (kit de 4 nas espécies de um monstro) e ápice vê o kit inteiro', () => {
    const access = (id: string) => accessibleMonsterCards(byId(id)).length;
    // Estreias de espécies com mais de um monstro: 3 cartas.
    for (const id of ['coelho_chifrudo', 'esqueleto_guardiao', 'gargula_de_pedra', 'minotauro_de_pedra', 'harpia_tempestuosa', 'wyvern_glacial', 'cavaleiro_do_abismo']) {
      expect(access(id), id).toBe(3);
    }
    // Espécies de um monstro: kit de 4 inteiro.
    for (const id of ['slime_azul', 'goblin_batedor', 'treant_jovem', 'elemental_de_gelo', 'bandido_renegado']) {
      expect(access(id), id).toBe(4);
    }
    // Ápices: kit completo da espécie.
    expect(access('cao_infernal')).toBe(7);
    for (const id of ['hidra_criogenica', 'quimera_ignea', 'golem_de_obsidiana', 'dragao_vermelho_jovem', 'ignis_dragao_imperador']) {
      expect(access(id), id).toBe(6);
    }
    for (const id of ['grifo_real', 'general_demonio', 'arquilich_abissal']) expect(access(id), id).toBe(5);
    // Nenhum monstro sem carta acessível; próximo gate só onde há carta bloqueada.
    for (const m of allMonsters) expect(accessibleMonsterCards(m).length, m.id).toBeGreaterThan(0);
    expect(nextLockedMonsterCards(byId('slime_azul'))).toEqual([]);
    expect(nextLockedMonsterCards(byId('coelho_chifrudo')).map((c) => c.id)).toEqual(['mon_fera_04_investida_predadora']);
  });

  it('Minotauro: exatamente 1 carta de ataque acessível (assinatura)', () => {
    const accessible = accessibleMonsterCards(byId('minotauro_de_pedra'));
    expect(accessible.filter((c) => parseEffect(c).damage).map((c) => c.id)).toEqual(['mon_mitico_02_rugido_ancestral']);
    expect(accessible).toHaveLength(3);
  });

  it('Javali Blindado Alfa acessa 5 cartas de fera no exame D', () => {
    const alfa = EXAMINERS.find((m) => m.id === 'javali_blindado_alfa')!;
    expect(alfa.species).toBe('fera');
    const accessible = accessibleMonsterCards(alfa);
    expect(accessible).toHaveLength(5);
    expect(accessible.filter((c) => parseEffect(c).damage)).toHaveLength(3);
    const deck = buildMonster(alfa, undefined, 20, () => 0.5).deck;
    expect(deck.every((c) => c.class === 'monster')).toBe(true);
  });

  it('examinadores humanos e duelistas mantêm deck de classe', () => {
    for (const id of ['instrutor_novato', 'examinador_de_kaelis', 'comandante_da_guilda', 'mercenario_rival', 'lider_dos_salteadores', 'cacadora_de_recompensas']) {
      const deck = buildMonster(byId(id), undefined, 20, () => 0.5).deck;
      expect(deck.every((c) => c.class !== 'monster'), id).toBe(true);
    }
  });
});

describe('deck do monstro 14/6 ponderado', () => {
  it('composição fixa: 14 ataque / 6 suporte, cópias por degrau', () => {
    const copies = (id: string) => {
      const deck = monsterSpeciesDeck(byId(id), 20)!;
      const map = new Map<string, number>();
      for (const c of deck) map.set(c.id, (map.get(c.id) ?? 0) + 1);
      return { deck, map };
    };
    // Minotauro: 1 ataque ×14, 2 suportes 3/3.
    const mino = copies('minotauro_de_pedra');
    expect(mino.deck).toHaveLength(20);
    expect(mino.map.get('mon_mitico_02_rugido_ancestral')).toBe(14);
    expect(mino.map.get('mon_mitico_01_aura_primordial')).toBe(3);
    expect(mino.map.get('mon_mitico_03_pele_de_lenda')).toBe(3);
    // Cão Infernal: 5 ataques 1/2/3/4/4, 2 suportes 3/3.
    const cao = copies('cao_infernal');
    const attackCopies = accessibleMonsterCards(byId('cao_infernal'))
      .filter((c) => parseEffect(c).damage).map((c) => cao.map.get(c.id));
    expect(attackCopies).toEqual([1, 2, 3, 4, 4]);
    expect(cao.deck.filter((c) => parseEffect(c).damage)).toHaveLength(14);
    expect(cao.deck.filter((c) => !parseEffect(c).damage)).toHaveLength(6);
    // Slime: 2 ataques 6/8, 2 suportes 3/3. Deck menor mantém a proporção.
    const slime = copies('slime_azul');
    expect(slime.map.get('mon_slime_01_mergulho_gelatinoso')).toBe(6);
    expect(slime.map.get('mon_slime_03_engolir_inteiro')).toBe(8);
    expect(monsterSpeciesDeck(byId('slime_azul'), 10)).toHaveLength(10);
    // Determinístico: mesmo monstro, mesmo deck (só a ordem do sorteio muda).
    expect(monsterSpeciesDeck(byId('cao_infernal'), 20)!.map((c) => c.id))
      .toEqual(monsterSpeciesDeck(byId('cao_infernal'), 20)!.map((c) => c.id));
    // Reconhecimento continua determinístico e somando 20.
    const scout = scoutMonsterDeck(byId('cao_infernal'), undefined);
    expect(scout.physical + scout.magical + scout.support).toBe(20);
  });

  it('calibração analítica: dano esperado dentro de ±25% do sistema antigo', () => {
    // "Hoje" da tabela do design (§6): média das 6 melhores cartas de ataque
    // que o monstro sorteava emprestadas das classes da região.
    const hoje: Record<string, number> = {
      slime_azul: 75, coelho_chifrudo: 85, lobo_cinzento: 105, goblin_batedor: 189,
      javali_blindado: 238, treant_jovem: 293, esqueleto_guardiao: 279, gargula_de_pedra: 304,
      minotauro_de_pedra: 405, lobo_invernal: 512, elemental_de_gelo: 580, yeti_das_neves: 652,
      harpia_tempestuosa: 742, bandido_renegado: 762, grifo_real: 897, golem_de_mitril: 1047,
      wyvern_glacial: 1163, hidra_criogenica: 1297, cao_infernal: 1012, cavaleiro_do_abismo: 1067,
      quimera_ignea: 1220, salamandra_gigante: 1354, golem_de_obsidiana: 1583,
      dragao_vermelho_jovem: 1593, general_demonio: 1516, arquilich_abissal: 1586,
      ignis_dragao_imperador: 1802,
    };
    let dentro15 = 0;
    for (const m of allMonsters) {
      const fighter = buildMonster(m, undefined, 20, () => 0.5);
      const attacks = fighter.deck.filter((c) => parseEffect(c).damage);
      const expected = attacks.reduce((sum, c) => {
        const d = parseEffect(c).damage!;
        const stat = d.scale === 'power' ? fighter.power : fighter.resistance;
        return sum + (d.base + stat * d.per) * d.hits;
      }, 0) / attacks.length;
      const diff = Math.abs(expected / hoje[m.id] - 1);
      if (diff <= 0.15) dentro15++;
      expect(diff, `${m.id}: ${Math.round(expected)} vs ${hoje[m.id]}`).toBeLessThanOrEqual(0.25);
    }
    // Meta de design: 26/27 dentro de ±15% (Arquilich compensa no suporte).
    expect(dentro15).toBeGreaterThanOrEqual(26);
  });
});

describe('Pacto de Sangue e goblin', () => {
  it('sacrifício: 8% do HP atual, piso, ignora barreira, nunca abaixo de 1 HP, evento no log', () => {
    const pacto = card('mon_demonio_02_pacto_de_sangue');
    expect(parseEffect(pacto).selfHpPct).toBe(8);
    const demon = dummy({ name: 'Demônio', hp: 1000, maxHp: 1000, shields: [{ value: 500, turns: 2, vs: 'all', reflect: 0, counter: 0, critGuard: 0 }] });
    const log: string[] = [];
    playCard(demon, dummy(), pacto, 1, noCrit, log);
    expect(demon.hp).toBe(920);
    expect(demon.shields[0].value).toBe(500); // barreira intacta: não é dano
    expect(log.join(' ')).toContain('sacrificou 80 HP');
    expect(demon.mods.some((m) => m.stat === 'power' && m.value === 30)).toBe(true);
    // HP baixo: o pacto não mata.
    const weak = dummy({ hp: 5, maxHp: 1000 });
    playCard(weak, dummy(), pacto, 1, noCrit, []);
    expect(weak.hp).toBeGreaterThanOrEqual(1);
    const atOne = dummy({ hp: 1, maxHp: 1000 });
    playCard(atOne, dummy(), pacto, 1, noCrit, []);
    expect(atOne.hp).toBe(1);
  });

  it('goblin rouba só Mana (nenhuma carta de monstro mexe em ouro)', () => {
    const saque = card('mon_goblin_04_saque_arcano');
    expect(parseEffect(saque).drain).toBe(60);
    const goblin = dummy({ mana: 500 });
    const foe = dummy({ mana: 200 });
    playCard(goblin, foe, saque, 1, noCrit, []);
    expect(foe.mana).toBe(140);
    expect(MONSTER_CARDS.some((c) => /ouro/i.test(c.effect))).toBe(false);
  });
});

describe('elemento herdado do monstro', () => {
  it('a mesma carta de fera é Vento no Lobo e Fogo no Cão (vantagem segue o monstro)', () => {
    const mordida = card('mon_fera_01_mordida_selvagem'); // 25 + Poder×10
    // Alvo de Terra: Vento vence Terra? Não — Terra vence Água; Vento perde
    // para Fogo. Contra alvo Fogo, carta Vento = ×0,85; carta Fogo = ×1.
    const wolf = dummy({ element: 'vento', species: 'fera' });
    const foeFire = dummy({ element: 'fogo' });
    playCard(wolf, foeFire, mordida, 1, noCrit, []);
    expect(foeFire.hp).toBe(100000 - Math.floor(125 * 0.85));
    const dog = dummy({ element: 'fogo', species: 'fera' });
    const foeFire2 = dummy({ element: 'fogo' });
    playCard(dog, foeFire2, mordida, 1, noCrit, []);
    expect(foeFire2.hp).toBe(100000 - 125);
    // Contra o herói Neutro, multiplicador 1 (nenhum buff escondido).
    const hero = dummy({ element: 'neutro' });
    playCard(dog, hero, mordida, 1, noCrit, []);
    expect(hero.hp).toBe(100000 - 125);
  });
});

describe('valores reais contextuais', () => {
  it('dano exibido == dano aplicado (sem crítico/esquiva/barreira), com postura e elemental', () => {
    const samples: [string, Partial<Fighter>, Partial<Fighter>][] = [
      ['mon_slime_03_engolir_inteiro', { power: 4, element: 'agua' }, { element: 'neutro' }],
      ['mon_fera_06_furia_alfa', { power: 21, element: 'agua', dealtMul: 1 }, { element: 'neutro', takenMul: 0.85 }],
      ['mon_harpia_05_tempestade_de_penas', { power: 29, element: 'vento' }, { element: 'terra' }],
      ['mon_dragao_06_ira_do_imperador', { power: 58, element: 'fogo' }, { element: 'vento', takenMul: 1.15 }],
      ['mon_mitico_02_rugido_ancestral', { power: 23, element: 'terra' }, { element: 'agua' }],
    ];
    for (const [id, selfOver, foeOver] of samples) {
      const c = card(id);
      const self = dummy(selfOver);
      const foe = dummy(foeOver);
      const line = cardValues(c, self, foe).find((l) => l.key.startsWith('ui.cardvalue.damage'))!;
      const shown = line.params.total as number;
      const before = foe.hp;
      playCard(self, foe, c, 1, noCrit, []);
      expect(before - foe.hp, id).toBe(shown);
    }
    // Selo do modificador quando elemental/postura mudam o número.
    const selo = cardValues(card('mon_dragao_06_ira_do_imperador'), dummy({ power: 58, element: 'fogo' }), dummy({ element: 'vento', takenMul: 1.15 }))[0];
    expect(selo.seals?.map((s) => s.key)).toEqual(['ui.cardvalue.seal_elemental', 'ui.cardvalue.seal_posture']);
    // Sem modificador, sem selo.
    const semSelo = cardValues(card('mon_slime_01_mergulho_gelatinoso'), dummy({ power: 4, element: 'agua' }), dummy({ element: 'neutro' }))[0];
    expect(semSelo.seals).toEqual([]);
    expect(semSelo.params.total).toBe(55);
  });

  it('barreira exata com tipo, cura, dreno, DoT, buff com antes/depois e sacrifício em HP', () => {
    const elemental = dummy({ resistance: 16, power: 23, element: 'agua' });
    const etereo = cardValues(card('mon_elemental_02_corpo_etereo'), elemental, dummy());
    expect(etereo).toEqual([{ key: 'ui.cardvalue.shield_magical', params: { value: 380 + 160, turns: 1 } }]);
    const slime = dummy({ resistance: 3, power: 4, hp: 100, maxHp: 278, element: 'agua' });
    expect(cardValues(card('mon_slime_04_regeneracao_viscosa'), slime, dummy()))
      .toEqual([{ key: 'ui.cardvalue.heal', params: { amount: 70 + 15 } }]);
    expect(cardValues(card('mon_goblin_04_saque_arcano'), dummy({ power: 9 }), dummy({ mana: 45 }))
      .find((l) => l.key === 'ui.cardvalue.drain')?.params.amount).toBe(45);
    const garra = cardValues(card('mon_fera_03_garra_dilacerante'), dummy({ power: 5 }), dummy());
    expect(garra.find((l) => l.key === 'ui.cardvalue.dot')?.params).toMatchObject({ perTurn: 35, turns: 2, total: 70 });
    const uivo = cardValues(card('mon_fera_02_uivo_da_cacada'), dummy({ power: 20 }), dummy());
    expect(uivo[0]).toMatchObject({ key: 'ui.cardvalue.buff_stat', params: { pct: 15, turns: 2, before: 20, after: 23 } });
    const pacto = cardValues(card('mon_demonio_02_pacto_de_sangue'), dummy({ hp: 1234, maxHp: 2000, power: 38 }), dummy());
    expect(pacto.find((l) => l.key === 'ui.cardvalue.sacrifice')?.params).toEqual({ pct: 8, amount: 98 });
  });

  it('arena: frame da carta do monstro carrega os valores e a tela mostra o layout A com detalhes ao tocar', () => {
    const hero = dummy({ name: 'Herói', deck: [card('mon_slime_01_mergulho_gelatinoso')] });
    const slimeFighter = buildMonster(byId('slime_azul'), undefined, 20, () => 0.5);
    const r = simulate(hero, slimeFighter, noCrit);
    const enemyFrame = r.frames.find((f) => f.side === 'enemy' && f.card?.startsWith('mon_'));
    expect(enemyFrame?.cardValues?.length).toBeGreaterThan(0);
    const replay: Replay = {
      monster: 'slime_azul', avatar: 'avatar_01', summary: [], outcome: r.outcome,
      frames: r.frames, start: r.start, step: r.frames.length, kind: 'hunt',
    };
    const html = arena(replay);
    expect(html).toContain('gcard-val');
    // 3 layouts simples (0.6.43): arena usa o A (arte cheia) e a faixa de
    // últimas cartas o mini A; tocar abre a folha de detalhes.
    expect(html).toContain('variant-battle');
    expect(html).toContain('variant-battle');
    expect(html).toContain('mini last');
    expect(html).toContain('data-card-detail');
    expect(html).not.toContain('data-card-info');
    // Nome da carta de monstro resolvido (não a chave crua).
    expect(html).not.toContain('data.monster_card');
  });

  it('preparação: kit do monstro com valores reais e próximo gate bloqueado', () => {
    let c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
    c = { ...c, level: 10, deck: addCardToDeck(c.deck, 'basic_01_strike', 0) };
    const ui: UiState = {
      lineage: { heroes: [] }, page: 'cacar', theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '',
      huntPrep: { monster: 'coelho_chifrudo', mode: 'single', duration: 60 },
    };
    const html = page(c, ui);
    expect(html).toContain(t('ui.hunt.kit_title'));
    expect(html).toContain('Mordida Selvagem');
    // Preparação usa o layout C (moldura simples).
    expect(html).toContain('variant-frame');
    expect(html).toContain('gcard-val');
    expect(html).toContain('Investida Predadora'); // próximo gate (15)
    expect(html).not.toContain('data.monster_card');
  });
});
