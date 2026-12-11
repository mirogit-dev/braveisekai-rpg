// Opção 2, Fase 3 — vantagem elemental e bônus contra espécie (GDD 0.6.22).
import { afterEach, describe, expect, it } from 'vitest';
import { ALL_CARDS, CARD_BY_ID, createCharacter } from './rules';
import { parseEffect } from './effects';
import { elementalDamageMul } from './preparation';
import { buildMonster, makeFighter, playCard, simulate, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { page, type UiState } from '../ui/views';

const card = (id: string) => CARD_BY_ID.get(id)!;
/** Lutador controlado: poder/resistência/sorte explícitos, sem mods. */
const dummy = (over: Partial<Fighter> = {}) =>
  makeFighter({ name: 'Alvo', hp: 5000, maxHp: 5000, mana: 5000, maxMana: 5000, power: 0, resistance: 0, luck: 0, deck: [], ...over });

afterEach(() => setLanguage('pt-BR'));

describe('elementalDamageMul: o círculo (Fase 3)', () => {
  it('forte ×1,15: Fogo>Vento, Vento>Terra, Terra>Água, Água>Fogo', () => {
    expect(elementalDamageMul('fogo', 'vento')).toBe(1.15);
    expect(elementalDamageMul('vento', 'terra')).toBe(1.15);
    expect(elementalDamageMul('terra', 'agua')).toBe(1.15);
    expect(elementalDamageMul('agua', 'fogo')).toBe(1.15);
  });
  it('Luz ↔ Escuridão é vantagem mútua (os dois lados ×1,15)', () => {
    expect(elementalDamageMul('luz', 'escuridao')).toBe(1.15);
    expect(elementalDamageMul('escuridao', 'luz')).toBe(1.15);
  });
  it('fraco ×0,85 quando o elemento do alvo vence o da carta', () => {
    expect(elementalDamageMul('vento', 'fogo')).toBe(0.85);
    expect(elementalDamageMul('terra', 'vento')).toBe(0.85);
    expect(elementalDamageMul('agua', 'terra')).toBe(0.85);
    expect(elementalDamageMul('fogo', 'agua')).toBe(0.85);
  });
  it('pares fora do círculo, mesmo elemento e Neutro não mudam o dano', () => {
    expect(elementalDamageMul('fogo', 'terra')).toBe(1);
    expect(elementalDamageMul('fogo', 'fogo')).toBe(1);
    expect(elementalDamageMul('neutro', 'fogo')).toBe(1);
    expect(elementalDamageMul('fogo', 'neutro')).toBe(1);
    expect(elementalDamageMul(undefined, 'fogo')).toBe(1);
    expect(elementalDamageMul('fogo', undefined)).toBe(1);
    expect(elementalDamageMul('desconhecido', 'fogo')).toBe(1);
  });
});

describe('elemento das 195 cartas (Fase 3)', () => {
  it('toda carta tem um elemento válido; a distribuição é a revisada', () => {
    const counts: Record<string, number> = {};
    for (const c of ALL_CARDS) {
      const el = c.element ?? 'neutro';
      expect(['fogo', 'agua', 'vento', 'terra', 'luz', 'escuridao', 'neutro']).toContain(el);
      counts[el] = (counts[el] ?? 0) + 1;
    }
    expect(counts).toEqual({ fogo: 10, agua: 6, vento: 8, terra: 7, luz: 45, escuridao: 32, neutro: 87 });
  });
  it('casos conferidos na revisão manual', () => {
    expect(card('mage_05_fireball').element).toBe('fogo');
    expect(card('mage_06_ice_lance').element).toBe('agua');
    expect(card('mage_03_wind_blade').element).toBe('vento');
    expect(card('mage_04_earth_spike').element).toBe('terra');
    expect(card('bless_01_smite').element).toBe('luz');
    expect(card('reneg_09_abyssal_claw').element).toBe('escuridao');
    expect(card('basic_01_strike').element).toBe('neutro');
    // Exceções manuais: égide genérica não é Água, purificação é Luz,
    // maldições simples do básico não são trevas, veneno não tem elemento.
    expect(card('mage_40_elemental_aegis').element).toBe('neutro');
    expect(card('bless_18_purify').element).toBe('luz');
    expect(card('reneg_25_necrotic_bile').element).toBe('escuridao');
    expect(card('basic_10_armor_break').element).toBe('neutro');
    expect(card('reneg_16_poison_dart').element).toBe('neutro');
  });
});

describe('vantagem elemental no combate (valores exatos)', () => {
  it('Bola de Fogo (220) ×1,15 contra Vento = 253; ×0,85 contra Água = 187; neutro contra Terra = 220', () => {
    const a = dummy();
    const vento = dummy({ element: 'vento' });
    playCard(a, vento, card('mage_05_fireball'), 1, () => 0.99, []);
    expect(vento.hp).toBe(5000 - 253);
    const agua = dummy({ element: 'agua' });
    playCard(dummy(), agua, card('mage_05_fireball'), 1, () => 0.99, []);
    expect(agua.hp).toBe(5000 - 187);
    const terra = dummy({ element: 'terra' });
    playCard(dummy(), terra, card('mage_05_fireball'), 1, () => 0.99, []);
    expect(terra.hp).toBe(5000 - 220);
  });
  it('Luz ×1,15 contra Escuridão e Escuridão ×1,15 contra Luz', () => {
    const dark = dummy({ element: 'escuridao' });
    playCard(dummy(), dark, card('bless_01_smite'), 1, () => 0.99, []);
    expect(dark.hp).toBe(5000 - 74); // 65 × 1,15 = 74,75 → 74
    const light = dummy({ element: 'luz' });
    playCard(dummy(), light, card('reneg_09_abyssal_claw'), 1, () => 0.99, []);
    expect(light.hp).toBe(5000 - 816); // 710 × 1,15 = 816,5 → 816
  });
  it('carta Neutra não muda o dano contra nenhum elemento', () => {
    const foe = dummy({ element: 'fogo' });
    playCard(dummy(), foe, card('basic_01_strike'), 1, () => 0.99, []);
    expect(foe.hp).toBe(5000 - 35);
  });
  it('o lutador monstro carrega espécie e elemento; sem eles, Neutro/sem espécie', () => {
    const withBoth = buildMonster({ id: 'teste', name: 'Teste', level: 10, drop: 'x', species: 'fera', element: 'fogo' }, undefined, 20, () => 0.5);
    expect(withBoth.element).toBe('fogo');
    expect(withBoth.species).toBe('fera');
    const bare = buildMonster({ id: 'teste', name: 'Teste', level: 10, drop: 'x' }, undefined, 20, () => 0.5);
    expect(bare.element).toBe('neutro');
    expect(bare.species).toBeUndefined();
  });
  it('luta só com cartas neutras não muda (empate aos 50 turnos)', () => {
    const a = dummy({ name: 'A', deck: [card('basic_01_strike')] });
    const b = dummy({ name: 'B', deck: [card('basic_01_strike')] });
    const r = simulate(a, b, () => 0.99);
    expect(r.outcome).toBe('draw');
    expect(r.turns).toBe(50);
  });
});

describe('bônus contra espécie no parser (Fase 3)', () => {
  it('o parser reconhece "+25% de dano contra Mortos-Vivos e Demônios"', () => {
    expect(parseEffect(card('bless_04_holy_lance')).bonus).toEqual({ pct: 25, when: 'foeSpecies', threshold: 0, species: ['morto_vivo', 'demonio'], boss: false });
  });
  it('"Monstros Míticos e Chefes" vira espécie mitico + chefe', () => {
    expect(parseEffect(card('bless_15_divine_excalibur')).bonus).toEqual({ pct: 25, when: 'foeSpecies', threshold: 0, species: ['mitico'], boss: true });
  });
  it('o parser ignora "contra chefes" de teto e "contra ataques físicos"', () => {
    expect(parseEffect(card('mage_19_gravity_crush')).bonus).toBeUndefined();
    expect(parseEffect(card('mage_35_arcane_ward')).bonus).toBeUndefined();
  });
  it('Lança Sagrada (235): ×1,25 contra Morto-Vivo = 293; sem bônus contra Fera = 235', () => {
    const undead = dummy({ species: 'morto_vivo' });
    playCard(dummy(), undead, card('bless_04_holy_lance'), 1, () => 0.99, []);
    expect(undead.hp).toBe(5000 - 293); // 235 × 1,25 = 293,75 → 293
    const beast = dummy({ species: 'fera' });
    playCard(dummy(), beast, card('bless_04_holy_lance'), 1, () => 0.99, []);
    expect(beast.hp).toBe(5000 - 235);
  });
  it('Presa do Dragão (1.040): ×1,30 contra Dragão = 1.352', () => {
    const dragon = dummy({ species: 'dragao' });
    playCard(dummy(), dragon, card('phys_13_dragon_fang'), 1, () => 0.99, []);
    expect(dragon.hp).toBe(5000 - 1352);
  });
  it('Julgamento da Deusa (1.850): ×1,25 contra chefe = 2.312; sem bônus contra alvo comum', () => {
    const boss = dummy({ boss: true });
    playCard(dummy(), boss, card('bless_15_divine_excalibur'), 1, () => 0.99, []);
    expect(boss.hp).toBe(5000 - 2312); // 1850 × 1,25 = 2312,5 → 2312
    const common = dummy();
    playCard(dummy(), common, card('bless_15_divine_excalibur'), 1, () => 0.99, []);
    expect(common.hp).toBe(5000 - 1850);
  });
});

describe('elemento exibido na carta (Fase 3)', () => {
  const hero = () => {
    const c = createCharacter({ name: 'Test', sex: 'Outros', avatar: 'avatar_01', gameClass: 'magical', goddessBonus: 'worker' });
    return { ...c, level: 20, deck: ['mage_05_fireball', 'basic_01_strike'] };
  };
  const ui = (pageName: string): UiState => ({ lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: 'todas' });
  it('o deck mostra "Magia · Fogo" na Bola de Fogo e traduz em EN', () => {
    // Moldura do guia (0.6.42): ataque de carta Mágica é tipo Magia.
    const html = page(hero(), ui('deck'));
    expect(html).toContain('Magia · Fogo');
    setLanguage('en');
    expect(page(hero(), ui('deck'))).toContain('Magic · Fire');
  });
});
