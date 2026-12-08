// Ramos do motor de combate (A-09), efeitos de cartas simplificados (A-10)
// e bônus da Deusa / recompensas de luta (M-20) — achados da auditoria.
import { describe, it, expect } from 'vitest';
import { CARD_BY_ID, countItem, createCharacter } from './rules';
import { parseEffect } from './effects';
import { buildMonster, fight, goldReward, huntBlock, makeFighter, playCard, playerFighter, simulate, xpReward } from './combat';
import { findMonsterById } from './monsters';
import { CYCLE_MS, previewWork, startWork } from './work';
import type { Fighter } from './combat';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
const card = (id: string) => CARD_BY_ID.get(id)!;
/** Lutador controlado: poder/resistência/sorte explícitos, sem mods. */
const dummy = (over: Partial<Fighter> = {}) =>
  makeFighter({ name: 'Alvo', hp: 5000, maxHp: 5000, mana: 5000, maxMana: 5000, power: 0, resistance: 0, luck: 0, deck: [], ...over });
/** Herói nível 100 com deck só de Cataclismo Supremo: vence no 1º turno. */
const archmage = (over: Partial<ReturnType<typeof hero>> = {}) => ({
  ...hero(), level: 100, hp: 10000, maxHp: 10000, mana: 3500, maxMana: 3500,
  power: 100, resistance: 100, luck: 100, deck: Array(20).fill('mage_30_apocalypse_nova'), ...over,
});

describe('playCard: crítico (A-09)', () => {
  it('crítico base é 150% (Poder 0, sem guarda)', () => {
    const a = dummy({ luck: 100 }), b = dummy();
    const log: string[] = [];
    playCard(a, b, card('basic_01_strike'), 1, () => 0, log);
    expect(b.hp).toBe(5000 - 52); // 35 × 1,5 = 52,5 → 52
    expect(log.join(' ')).toContain('52 de dano (CRÍTICO)');
  });
  it('Poder aumenta e Resistência reduz o dano crítico', () => {
    const a = dummy({ power: 10, luck: 100 }), b = dummy();
    playCard(a, b, card('basic_01_strike'), 1, () => 0, []);
    expect(b.hp).toBe(5000 - 216); // (35 + 100) × 1,6
    const guarded = dummy({ power: 10, luck: 100 }), tough = dummy({ resistance: 30 });
    playCard(guarded, tough, card('basic_01_strike'), 1, () => 0, []);
    expect(tough.hp).toBe(5000 - 175); // (35 + 100) × 1,3 (guarda 30)
  });
  it('sem Sorte e sem chance de crítico, não há crítico', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('basic_01_strike'), 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 35);
  });
});

describe('playCard: fuga (A-09)', () => {
  const bomb = () => card('basic_15_smoke_bomb');
  it('com HP < 30%, a fuga pode dar certo e retorna fled', () => {
    const a = dummy({ hp: 1000 }), b = dummy();
    expect(playCard(a, b, bomb(), 1, () => 0, [])).toBe('fled');
    expect(a.mana).toBe(5000 - 50);
  });
  it('fuga falhada dá 20% de guarda, sem fugir', () => {
    const a = dummy({ hp: 1000 }), b = dummy();
    const log: string[] = [];
    expect(playCard(a, b, bomb(), 1, () => 0.99, log)).toBeUndefined();
    expect(a.guard).toBe(20);
    expect(log.join(' ')).toContain('a fuga falhou');
  });
  it('com HP ≥ 30%, a bomba dá 25% de esquiva em vez de fugir', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, bomb(), 1, () => 0.99, []);
    expect(a.dodge).toBe(25);
  });
});

describe('playCard: empate aos 50 turnos (A-09)', () => {
  it('quando ninguém causa dano, a luta empata no turno 50', () => {
    const a = dummy({ name: 'A', deck: [card('basic_02_guard')] });
    const b = dummy({ name: 'B', deck: [card('basic_02_guard')] });
    const r = simulate(a, b, () => 0.99);
    expect(r.outcome).toBe('draw');
    expect(r.turns).toBe(50);
  });
});

describe('playCard: poções (A-09)', () => {
  it('poção de Mana tem limite de 2 usos por batalha', () => {
    const a = dummy({ mana: 100 }), b = dummy();
    const log: string[] = [];
    playCard(a, b, card('basic_05_mana_pot'), 1, () => 0.99, log);
    expect(a.mana).toBe(480); // 100 + 80 + 6% de 5000
    playCard(a, b, card('basic_05_mana_pot'), 1, () => 0.99, log);
    expect(a.mana).toBe(860);
    expect(a.potions).toBe(2);
    playCard(a, b, card('basic_05_mana_pot'), 1, () => 0.99, log);
    expect(a.mana).toBe(860);
    expect(a.potions).toBe(2);
    expect(log.join(' ')).toContain('sem usos restantes');
  });
  it('poção de cura com HP cheio vira barreira de 50', () => {
    const a = dummy(), b = dummy();
    const log: string[] = [];
    playCard(a, b, card('basic_04_heal_pot'), 1, () => 0.99, log);
    expect(a.hp).toBe(5000);
    expect(a.shields).toHaveLength(1);
    expect(a.shields[0].value).toBe(50);
    expect(log.join(' ')).toContain('virou um escudo de 50');
  });
  it('poção de Mana com Mana cheia vira barreira de 50', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('basic_05_mana_pot'), 1, () => 0.99, []);
    expect(a.mana).toBe(5000);
    expect(a.shields).toHaveLength(1);
    expect(a.shields[0].value).toBe(50);
    expect(a.potions).toBe(1);
  });
  it('poção de cura ferido restaura 120 + 6% do HP máximo', () => {
    const a = dummy({ hp: 4000 }), b = dummy();
    playCard(a, b, card('basic_04_heal_pot'), 1, () => 0.99, []);
    expect(a.hp).toBe(4420);
  });
});

describe('playCard: selo (A-09)', () => {
  it('Grilhões da Alma impedem carta de Cura/Escudo, mas a Mana é gasta', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('reneg_43_soul_shackle'), 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 400);
    expect(b.mods).toEqual([{ target: 'foe', stat: 'sealed', value: -1, flat: true, turns: 3 }]);
    const log: string[] = [];
    playCard(b, a, card('basic_04_heal_pot'), 1, () => 0.99, log);
    expect(b.hp).toBe(4600);
    expect(b.mana).toBe(5000 - 20);
    expect(b.shields).toHaveLength(0);
    expect(log.join(' ')).toContain('bloqueada pelos Grilhões');
  });
});

describe('playCard: atordoamento (A-09)', () => {
  it('com Sorte 100, o atordoamento sempre acerta (35%)', () => {
    const a = dummy({ luck: 100 }), b = dummy();
    playCard(a, b, card('phys_10_lion_roar'), 1, () => 0, []);
    expect(b.stunned).toBe(true);
  });
  it('com Sorte 0, nunca atordoa', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('phys_10_lion_roar'), 1, () => 0.99, []);
    expect(b.stunned).toBe(false);
    expect(b.hp).toBe(5000 - 620);
  });
});

describe('playCard: esquiva, roubo de vida e dreno (A-09)', () => {
  it('esquiva anula o golpe e zera a esquiva', () => {
    const a = dummy(), b = dummy({ dodge: 100 });
    playCard(a, b, card('basic_01_strike'), 1, () => 0.5, []);
    expect(b.hp).toBe(5000);
    expect(b.dodge).toBe(0);
  });
  it('roubo de vida cura 35% do dano causado', () => {
    const a = dummy({ hp: 4000 }), b = dummy();
    playCard(a, b, card('reneg_03_blood_drain'), 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 150);
    expect(a.hp).toBe(4052);
  });
  it('dreno transfere até 180 de Mana do inimigo', () => {
    const a = dummy({ mana: 1000 }), b = dummy({ mana: 500 });
    playCard(a, b, card('reneg_36_mana_leech'), 1, () => 0.99, []);
    expect(a.mana).toBe(1000 - 150 + 180);
    expect(b.mana).toBe(500 - 180);
    expect(b.hp).toBe(5000);
  });
});

describe('playCard: barreira, contra-ataque, estilhaçar e quebra de escudo (A-09)', () => {
  it('barreira absorve o dano e o contra-ataque devolve 90', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('phys_21_riposte'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 225, counter: 90, vs: 'physical' });
    playCard(b, a, card('basic_01_strike'), 1, () => 0.99, []);
    expect(a.hp).toBe(5000);
    expect(a.shields[0].value).toBe(190);
    expect(b.hp).toBe(5000 - 90);
  });
  it('estilhaçar destrói até 500 de escudo antes do dano', () => {
    const a = dummy(), b = dummy({ shields: [{ value: 300, turns: 2, vs: 'all', reflect: 0, counter: 0, critGuard: 0 }] });
    playCard(a, b, card('phys_09_armor_splitter'), 1, () => 0.99, []);
    expect(b.shields).toHaveLength(0);
    expect(b.hp).toBe(5000 - 510);
  });
  it('escudo quebrado com Anjo da Guarda cura 250 de HP', () => {
    const a = dummy({ hp: 4000 }), b = dummy({ power: 100 });
    playCard(a, b, card('bless_37_guardian_angel'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 450, breakHeal: 250 });
    playCard(b, a, card('basic_01_strike'), 1, () => 0.99, []);
    // 1035 de dano: 450 no escudo, 585 no HP, +250 da quebra = 3665.
    expect(a.hp).toBe(3665);
    expect(a.shields).toHaveLength(0);
  });
});

describe('playCard: limpeza, dissipar e imunidade (A-09)', () => {
  it('limpeza remove debuffs, dots e agonia, e cura', () => {
    const a = dummy({ hp: 4000, mods: [{ target: 'foe', stat: 'power', value: -10, flat: true, turns: 3 }], dots: [{ kind: 'burn', perTurn: 10, turns: 2, stacks: 1 }], agony: { damage: 5, turns: 2 } });
    playCard(a, dummy(), card('bless_21_cleanse_aura'), 1, () => 0.99, []);
    expect(a.mods).toEqual([]);
    expect(a.dots).toEqual([]);
    expect(a.agony).toBeUndefined();
    expect(a.hp).toBe(4450);
  });
  it('dissipar remove 1 buff positivo do inimigo', () => {
    const a = dummy(), b = dummy({ mods: [{ target: 'self', stat: 'power', value: 15, flat: true, turns: 3 }] });
    playCard(a, b, card('bless_05_purifying_flame'), 1, () => 0.99, []);
    expect(b.mods).toEqual([]);
    expect(b.hp).toBe(5000 - 310);
  });
  it('imunidade impede o dot, mas não o dano', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('mage_40_elemental_aegis'), 1, () => 0.99, []);
    expect(a.immune).toBe(2);
    expect(a.shields[0].value).toBe(420);
    playCard(b, a, card('reneg_30_oblivion_toxin'), 1, () => 0.99, []);
    expect(a.dots).toEqual([]);
    expect(a.hp).toBe(5000 - (1550 - 420));
  });
});

describe('playCard: emboscada no 1º turno (A-09)', () => {
  it('Ambush no turno 1 compra e joga 1 carta extra', () => {
    const a = dummy({ name: 'A', deck: [card('basic_14_ambush'), card('basic_01_strike'), card('basic_01_strike')] });
    const b = dummy({ name: 'B', deck: [card('basic_01_strike')] });
    const r = simulate(a, b, () => 0);
    const firstTurn = r.frames.filter((f) => f.turn === 1 && f.side === 'player');
    expect(firstTurn).toHaveLength(2);
    expect(firstTurn.map((f) => f.card)).toEqual(['basic_14_ambush', 'basic_01_strike']);
  });
});

describe('efeitos de cartas simplificados (A-10, GDD_GAPS.md)', () => {
  it('mage_36 Escudo de Mana funciona como barreira comum, sem converter em Mana', () => {
    const a = dummy({ resistance: 10 }), b = dummy();
    expect(parseEffect(card('mage_36_mana_shield')).shield).toMatchObject({ base: 260, per: 10, turns: 2, vs: 'all' });
    playCard(a, b, card('mage_36_mana_shield'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 360, turns: 2, vs: 'all' });
    playCard(b, a, card('basic_01_strike'), 1, () => 0.99, []);
    expect(a.hp).toBe(5000); // 35 absorvidos pela barreira
    expect(a.mana).toBe(5000 - 150); // nada convertido em perda de Mana
  });
  it('mage_41 Absorvedor não converte o bloqueio em Mana', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('mage_41_spell_absorber'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 480, turns: 1, vs: 'all' });
    playCard(b, a, card('basic_01_strike'), 1, () => 0.99, []);
    expect(a.hp).toBe(5000);
    expect(a.mana).toBe(5000 - 370); // sem os 40% do bloqueio em Mana
  });
  it('mage_37 Barreira de Vento aplica só a barreira, sem bônus de fuga', () => {
    const a = dummy(), b = dummy();
    expect(parseEffect(card('mage_37_wind_barrier')).mods).toEqual([]);
    playCard(a, b, card('mage_37_wind_barrier'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 240, turns: 1 });
    expect(a.dodge).toBe(0);
  });
  it('phys_31 Corpo de Rocha aplica só a barreira, sem reduzir dano contínuo', () => {
    const a = dummy(), b = dummy();
    expect(parseEffect(card('phys_31_stone_body')).mods).toEqual([]);
    playCard(a, b, card('phys_31_stone_body'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 830, turns: 1 });
  });
  it('bless_35 Barreira do Santuário aplica só a barreira, sem reduzir maldições', () => {
    const a = dummy(), b = dummy();
    expect(parseEffect(card('bless_35_sanctuary_wall')).mods).toEqual([]);
    playCard(a, b, card('bless_35_sanctuary_wall'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 240, turns: 1 });
  });
  it('reneg_30 Toxina aplica Envenenamento Letal (480/turno por 3 turnos)', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('reneg_30_oblivion_toxin'), 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 1550);
    expect(b.dots).toEqual([{ kind: 'poison', perTurn: 480, turns: 3, stacks: 1 }]);
  });
  it('reneg_30 NÃO ignora imunidades (simplificação documentada)', () => {
    const a = dummy(), b = dummy({ immune: 2 });
    playCard(a, b, card('reneg_30_oblivion_toxin'), 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 1550); // o dano entra
    expect(b.dots).toEqual([]); // o veneno, não
  });
  it('reneg_38 Barreira Profana aplica o Sangramento ao ser jogada, não ao ser atacada', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, card('reneg_38_dark_barrier'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 480, turns: 1 });
    expect(b.dots).toEqual([{ kind: 'bleed', perTurn: 90, turns: 3, stacks: 1 }]);
  });
  it('phys_34 Quebra-Feitiços recupera 80 de Mana sem exigir bloqueio de magia', () => {
    const a = dummy({ mana: 1000 }), b = dummy();
    playCard(a, b, card('phys_34_spell_breaker'), 1, () => 0.99, []);
    expect(a.shields[0]).toMatchObject({ value: 1120, vs: 'magical' });
    expect(a.mana).toBe(1000 - 200 + 80); // nenhuma magia foi bloqueada
  });
  it('Armadilha (basic_13) não causa dano: só o debuff de -10% de ataque', () => {
    const a = dummy(), b = dummy();
    expect(parseEffect(card('basic_13_trap')).damage).toBeUndefined();
    playCard(a, b, card('basic_13_trap'), 1, () => 0.99, []);
    expect(b.hp).toBe(5000);
    expect(b.mods).toEqual([{ target: 'foe', stat: 'damage', value: -10, flat: true, turns: 2 }]);
  });
});

describe('bônus da Deusa e recompensas de luta (M-20)', () => {
  it('Trabalhador dá +10 de resistência contra NPC, e nada contra monstro comum', () => {
    const c = { ...hero(), goddessBonus: 'worker' as const };
    expect(playerFighter(c, findMonsterById('bandido_renegado').monster).mods).toEqual([
      { target: 'self', stat: 'resistance', value: 10, flat: false, turns: 999 },
    ]);
    expect(playerFighter(c, findMonsterById('slime_azul').monster).mods).toEqual([]);
    expect(playerFighter({ ...hero(), goddessBonus: 'wealth' }, findMonsterById('bandido_renegado').monster).mods).toEqual([]);
  });
  it('Trabalhador ganha +15% de itens no trabalho (1 ciclo de Flores)', () => {
    const base = { ...hero(), mana: 300 };
    const w = startWork({ ...base, goddessBonus: 'worker' }, 'flores', 15, 1000);
    const o = startWork({ ...base, goddessBonus: 'wealth' }, 'flores', 15, 1000);
    const rw = previewWork(w, 1000 + CYCLE_MS);
    const ro = previewWork(o, 1000 + CYCLE_MS);
    expect(rw.bonus).toBe(1);
    expect(rw.items - ro.items).toBe(1);
  });
  it('Riqueza dá +15% de chance de drop (rng 0,8: só ela dropa)', () => {
    const rich = fight(archmage({ goddessBonus: 'wealth' }), 'slime_azul', () => 0.8);
    expect(rich.outcome).toBe('victory');
    expect(countItem(rich.character, 'gel_de_slime')).toBe(1);
    const plain = fight(archmage({ goddessBonus: 'worker' }), 'slime_azul', () => 0.8);
    expect(plain.outcome).toBe('victory');
    expect(countItem(plain.character, 'gel_de_slime')).toBe(0);
  });
  it('goldReward e xpReward: comum ×1, chefe ×5 ouro e ×4 XP', () => {
    const slime = findMonsterById('slime_azul').monster;
    const minotauro = findMonsterById('minotauro_de_pedra').monster;
    expect(goldReward(slime)).toBe(12);
    expect(goldReward(minotauro)).toBe(740);
    expect(xpReward(slime)).toBe(50);
    expect(xpReward(minotauro)).toBe(2240);
  });
  it('huntBlock: trabalhando, sem deck, HP < 25% e o caso livre', () => {
    expect(huntBlock({ ...hero(), idle: { profession: 'flores', city: 'Verena', startedAt: 0, duration: 15 } })).toBe('Encerre o trabalho antes de caçar.');
    expect(huntBlock(hero())).toBe('Equipe pelo menos 1 carta no menu Deck.');
    expect(huntBlock({ ...hero(), deck: ['basic_01_strike'], hp: 100 })).toBe('HP abaixo de 25%. Descanse antes de lutar.');
    expect(huntBlock({ ...hero(), deck: ['basic_01_strike'] })).toBe('');
  });
  it('buildMonster segue o nível do monstro e chefes têm o dobro de HP', () => {
    const slime = buildMonster(findMonsterById('slime_azul').monster, undefined, 10, () => 0.5);
    expect(slime.hp).toBe(278);
    const boss = buildMonster(findMonsterById('minotauro_de_pedra').monster, undefined, 10, () => 0.5);
    expect(boss.hp).toBe(2 * (230 + 35 * 48));
    expect(boss.boss).toBe(true);
  });
});
