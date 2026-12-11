// Cartas: valores reais (0.6.41/0.6.42) + os 3 layouts simples (GDD
// 0.6.43, protótipo v5 aprovado pelo Pablo em 11/12/2026 depois que a
// moldura ornamentada da 0.6.42 deformou no teste ao vivo): A arte cheia
// nas batalhas, B linha horizontal no Deck com os filtros, C moldura
// simples na preparação; nome completo sempre, alturas fixas, valor real
// na frente e folha de detalhes comum ao tocar (texto completo, todas as
// linhas de valor e a fórmula — o botão "?" da 0.6.42 saiu). Tipos do
// guia Ataque/Magia/Barreira/Cura/Suporte e Waifus fora de carta (NPCs).
import { afterEach, describe, expect, it } from 'vitest';
import { ALL_CARDS, CARD_BY_ID, createCharacter } from './rules';
import { MONSTER_CARDS } from './monster-cards';
import { cardValues, makeFighter, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { cardDetailLines, cardType, page, type UiState } from '../ui/views';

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

describe('layout B (linha) na lista do Deck', () => {
  it('nome completo, detalhes ao tocar, Mana e valor real base do herói', () => {
    const html = page(hero(), ui());
    // Nome mais longo em PT (25) inteiro, sem truncar.
    expect(html).toContain('Esmagamento Gravitacional');
    expect(html).toContain('variant-list');
    expect(html).toContain('card-list');
    expect(html).toContain('data-card-detail="mage_05_fireball"');
    // O botão "?" e a moldura ornamentada da 0.6.42 saíram.
    expect(html).not.toContain('data-card-info');
    expect(html).not.toContain('tcg-');
    // Equipar continua na linha (e não abre detalhes: é botão, o handler
    // de toque na carta só age fora de botões).
    expect(html).toContain('data-add="mage_05_fireball"');
    expect(html).toContain('Equipar 0/5');
    // Bola de Fogo com Poder 20: 220 + 20 × 10 = 420 de dano mágico (base,
    // sem vantagem elemental nem postura na lista do Deck).
    expect(html).toContain('420 de dano mágico');
    expect(html).toContain('Magia · Fogo');
  });

  it('nome mais longo em ES (28) também aparece completo', () => {
    setLanguage('es');
    const html = page(hero('physical'), ui());
    expect(html).toContain('Égida del Señor de la Guerra');
    expect(html).toContain('variant-list');
  });

  it('Waifu não usa carta: aba Companheira segue perfil de NPC', () => {
    const html = page(hero(), ui({ deckTab: 'companion' }));
    expect(html).toContain('waifu-card');
    expect(html).not.toContain('gcard');
    expect(html).not.toContain('data-card-detail');
  });
});

describe('folha de detalhes comum (toque em qualquer variante)', () => {
  it('mostra arte, nome, meta, valores do contexto e fórmula/texto completo', () => {
    const values = cardDetailLines(cardValues(CARD_BY_ID.get('mage_05_fireball')!, dummy(), dummy({ element: 'planta' })));
    const html = page(hero(), ui({ cardDetail: { id: 'mage_05_fireball', values, element: 'fogo' } }));
    expect(html).toContain('card-detail');
    expect(html).toContain('Bola de Fogo');
    expect(html).toContain('Magia');
    expect(html).toContain('Custo de Mana: 95');
    expect(html).toContain('Fogo');
    expect(html).toContain('Mágica');
    expect(html).toContain('Valores reais');
    // Todas as linhas do contexto (dano + queimadura), não só a principal.
    expect(html).toContain('Queimadura');
    expect(html).toContain('Fórmula');
    expect(html).toContain('data-card-detail-close');
    expect(html).toContain('data-card-detail-backdrop');
  });

  it('carta de monstro: espécie e elemento herdado na meta', () => {
    const card = MONSTER_CARDS[0];
    const values = cardDetailLines(cardValues(card, dummy(), dummy()));
    const html = page(hero(), ui({ cardDetail: { id: card.id, values, element: 'agua' } }));
    expect(html).toContain('card-detail');
    expect(html).toContain('Água');
    expect(html).not.toContain('data.monster_card');
  });
});
