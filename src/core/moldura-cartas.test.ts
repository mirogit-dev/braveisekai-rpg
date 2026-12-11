// Moldura dourada do guia de cartas (GDD 0.6.42, protótipo aprovado pelo
// Pablo em 11/12/2026): nome completo sempre, fórmula atrás do botão "?",
// valor real em destaque (incl. as 195 cartas do jogador, frente pendente
// da 0.6.41), tipos do guia Ataque/Magia/Barreira/Cura/Suporte e Waifus
// fora da moldura (são NPCs, não cartas).
import { afterEach, describe, expect, it } from 'vitest';
import { ALL_CARDS, CARD_BY_ID, createCharacter } from './rules';
import { MONSTER_CARDS } from './monster-cards';
import { cardValues, makeFighter, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { cardType, page, type UiState } from '../ui/views';

const dummy = (over: Partial<Fighter> = {}): Fighter => makeFighter({
  name: 'Alvo', hp: 500, maxHp: 1000, mana: 200, maxMana: 300,
  power: 20, resistance: 15, luck: 10, deck: [], ...over,
});
const ui = (over: Partial<UiState> = {}): UiState => ({
  lineage: { heroes: [] }, page: 'deck', theme: 'rebirth', toast: '', modal: '',
  filter: '', deckFilter: 'todas', deckTab: 'cards', ...over,
});
const hero = (gameClass: 'magical' | 'physical' = 'magical') => ({
  ...createCharacter({ name: 'Teste', sex: 'Outros' as const, avatar: 'avatar_01', gameClass, goddessBonus: 'worker' as const }),
  level: 100, power: 20, resistance: 15, luck: 10,
});

afterEach(() => setLanguage('pt-BR'));

describe('valores reais em todas as cartas (195 do jogador + 60 de monstros)', () => {
  it('toda carta tem pelo menos uma linha de valor real', () => {
    const self = dummy();
    const foe = dummy({ element: 'fogo', species: 'fera' });
    for (const c of [...ALL_CARDS, ...MONSTER_CARDS]) {
      expect(cardValues(c, self, foe).length, c.id).toBeGreaterThan(0);
    }
  });

  it('fuga e agonia ganham linha com a mesma conta do combate', () => {
    const smoke = CARD_BY_ID.get('basic_15_smoke_bomb')!;
    // Sorte 10 → min(90, 10 × 0,9 + 30) = 39%.
    expect(cardValues(smoke, dummy(), dummy())).toEqual([
      { key: 'ui.cardvalue.flee', params: { value: '39' } },
    ]);
    const agony = CARD_BY_ID.get('reneg_37_curse_agony')!;
    // Poder 20 → piso(110 + 20 × 3) = 170 por 3 turnos.
    expect(cardValues(agony, dummy(), dummy())).toEqual([
      { key: 'ui.cardvalue.agony', params: { value: 170, turns: 3 } },
    ]);
  });
});

describe('tipos do guia derivados de kind + classe', () => {
  it('ataque físico é Ataque, ataque de Mágica é Magia, defesa é Barreira', () => {
    expect(cardType(CARD_BY_ID.get('phys_01_heavy_slash')!)).toBe('attack');
    expect(cardType(CARD_BY_ID.get('mage_05_fireball')!)).toBe('magic');
    expect(cardType(CARD_BY_ID.get('basic_03_aura')!)).toBe('barrier');
    expect(cardType(CARD_BY_ID.get('bless_16_minor_heal')!)).toBe('heal');
    expect(cardType(CARD_BY_ID.get('basic_15_smoke_bomb')!)).toBe('support');
  });
});

describe('moldura na grade do Deck', () => {
  it('nome completo, botão ? com a fórmula, Mana e valor real base do herói', () => {
    const html = page(hero(), ui());
    // Nome mais longo em PT (25) inteiro no cabeçalho, sem truncar.
    expect(html).toContain('Esmagamento Gravitacional');
    expect(html).toContain('tcg-name');
    expect(html).toContain('data-card-info');
    expect(html).toContain('tcg-formula');
    expect(html).toContain('type-magic compact');
    // Bola de Fogo com Poder 20: 220 + 20 × 10 = 420 de dano mágico (base,
    // sem vantagem elemental nem postura na grade do Deck).
    expect(html).toContain('420 de dano mágico');
    expect(html).toContain('Magia · Fogo');
  });

  it('nome mais longo em ES (28) também aparece completo', () => {
    setLanguage('es');
    const html = page(hero('physical'), ui());
    expect(html).toContain('Égida del Señor de la Guerra');
  });

  it('Waifu não usa a moldura: aba Companheira segue perfil de NPC', () => {
    const html = page(hero(), ui({ deckTab: 'companion' }));
    expect(html).toContain('waifu-card');
    expect(html).not.toContain('tcg-head');
    expect(html).not.toContain('data-card-info');
  });
});
