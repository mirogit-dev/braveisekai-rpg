// Opção 2, Fase 2 (GDD 0.6.21): preparação de batalha — postura, reconhecimento
// do monstro (fraqueza + tendência do deck) e presets de deck.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_CARDS, CARD_BY_ID, addCardToDeck, createCharacter } from './rules';
import { fight, makeFighter, playCard, playerFighter, simulate, scoutMonsterDeck, type Fighter } from './combat';
import { hunt } from './guild';
import { findMonsterById } from './monsters';
import { migrate } from './save';
import { setLanguage, t } from './i18n';
import { parseEffect } from './effects';
import { BATTLE_POSTURE_MULTS, battlePostureOf, elementWeakness, isBattlePosture, isValidDeckPreset, loadDeckPreset, saveDeckPreset, setBattlePosture } from './preparation';
import { page, type UiState } from '../ui/views';

const hero = () => {
  let c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const ui = (pageName: string, deckTab?: 'cards' | 'preparation' | 'companion', hunt: Partial<Pick<UiState, 'huntRegion' | 'huntPrep' | 'huntConfirm'>> = {}): UiState => ({ lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '', deckTab, ...hunt });
const slime = findMonsterById('slime_azul').monster;
const slimeRegion = findMonsterById('slime_azul').region;
const strike = CARD_BY_ID.get('basic_01_strike')!;
const smoke = CARD_BY_ID.get('basic_15_smoke_bomb')!;
const noCrit = () => 0.99;
const store = new Map<string, string>();

beforeEach(() => {
  setLanguage('pt-BR');
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('postura de batalha', () => {
  it('os multiplicadores são os do trabalho [PROV]: Cauteloso 0,9/0,85, Ambicioso 1,15/1,15', () => {
    expect(BATTLE_POSTURE_MULTS).toEqual({
      cautious: { dealt: 0.9, taken: 0.85 },
      balanced: { dealt: 1, taken: 1 },
      ambitious: { dealt: 1.15, taken: 1.15 },
    });
    expect(isBattlePosture('cautious')).toBe(true);
    expect(isBattlePosture('x')).toBe(false);
  });

  it('padrão é Equilibrado; setBattlePosture persiste e ignora valor inválido', () => {
    const c = hero();
    expect(battlePostureOf(c)).toBe('balanced');
    const next = setBattlePosture(c, 'ambitious');
    expect(next.battlePosture).toBe('ambitious');
    expect(battlePostureOf(next)).toBe('ambitious');
    expect(setBattlePosture(c, 'x')).toBe(c);
    expect(battlePostureOf({ ...c, battlePosture: 'x' as never })).toBe('balanced');
  });

  it('playerFighter usa a postura do parâmetro, ou a guardada no save', () => {
    const c = { ...hero(), power: 10 };
    expect(playerFighter(c, slime, 'cautious')).toMatchObject({ dealtMul: 0.9, takenMul: 0.85 });
    expect(playerFighter(c, slime, 'ambitious')).toMatchObject({ dealtMul: 1.15, takenMul: 1.15 });
    expect(playerFighter(c, slime)).toMatchObject({ dealtMul: 1, takenMul: 1 });
    expect(playerFighter({ ...c, battlePosture: 'ambitious' }, slime)).toMatchObject({ dealtMul: 1.15, takenMul: 1.15 });
    // O parâmetro vence a postura guardada.
    expect(playerFighter({ ...c, battlePosture: 'cautious' }, slime, 'ambitious')).toMatchObject({ dealtMul: 1.15, takenMul: 1.15 });
  });

  it('dano causado e recebido seguem a postura, com valores exatos', () => {
    // Golpe Básico: 35 + Poder × 10; com Poder 10, 135 de base (sem crítico com rng 0,99).
    const e = parseEffect(strike);
    const base = e.damage!.base + 10 * e.damage!.per;
    expect(base).toBe(135);
    const attacker = (posture: 'cautious' | 'balanced' | 'ambitious') =>
      playerFighter({ ...hero(), power: 10 }, slime, posture);
    const target = (): Fighter => makeFighter({ name: 'Alvo', hp: 10000, maxHp: 10000, mana: 100, maxMana: 100, power: 0, resistance: 0, luck: 0, deck: [strike] });
    for (const [posture, dealt] of [['cautious', 121], ['balanced', 135], ['ambitious', 155]] as const) {
      const foe = target();
      playCard(attacker(posture), foe, strike, 1, noCrit, []);
      expect(foe.hp).toBe(10000 - dealt);
    }
    // Dano recebido: o monstro (Poder 0) causa 35 de base contra o herói.
    for (const [posture, taken] of [['cautious', 29], ['balanced', 35], ['ambitious', 40]] as const) {
      const player = attacker(posture);
      const foe = target();
      playCard(foe, player, strike, 1, noCrit, []);
      expect(player.hp).toBe(player.maxHp - taken);
    }
  });

  it('a intervenção da Waifu NÃO segue a postura do herói', () => {
    // Só a intervenção causa dano aqui: os dois decks são só Fumaça de Fuga
    // (sem dano, sem barreira). Elara, Nv 20, Poder 10, afinidade 1, a cada
    // 7 turnos (ritmo novo, 0.6.32): 7 intervenções nos turnos 7, 14, 21,
    // 28, 35, 42 e 49 — dano 20×9,6 + 10×10,8 = 300 cada (7×300 = 2100) +
    // Queimadura 32/turno × 3 por intervenção (20 ticks no total: 6×3 +
    // 2 da última, que queima nos turnos 49 e 50 — o tick cai no
    // `startTurn` do alvo, no mesmo turno da aplicação = 640). Total 2740.
    const c = { ...hero(), level: 20, power: 10, hp: 1000, maxHp: 1000, mana: 10000, maxMana: 10000, waifu: 'elara', deck: Array(20).fill(smoke.id) };
    const foe = (): Fighter => makeFighter({ name: 'Alvo', hp: 100000, maxHp: 100000, mana: 10000, maxMana: 10000, power: 10, resistance: 10, luck: 0, deck: Array(20).fill(smoke) });
    for (const posture of ['balanced', 'ambitious'] as const) {
      const result = simulate(playerFighter(c, slime, posture), foe(), noCrit);
      expect(result.outcome).toBe('draw');
      expect(result.turns).toBe(50);
      expect(result.frames[result.frames.length - 1].hp[1]).toBe(97260);
    }
  });

  it('fight() e hunt() aceitam a postura por parâmetro sem gravá-la no save', () => {
    const c = { ...hero(), hp: hero().maxHp, mana: hero().maxMana };
    const r = fight(c, 'slime_azul', noCrit, 'ambitious');
    expect(['victory', 'defeat', 'draw', 'fled']).toContain(r.outcome);
    expect(r.character.battlePosture).toBeUndefined();
    const h = hunt(c, 'slime_azul', false, noCrit, 'cautious');
    expect(['victory', 'defeat', 'draw', 'fled']).toContain(h.outcome);
  });
});

describe('reconhecimento do monstro', () => {
  it('a fraqueza segue o círculo Fogo > Vento > Terra > Água > Fogo e Luz ↔ Escuridão', () => {
    expect(elementWeakness('fogo')).toBe('agua');
    expect(elementWeakness('vento')).toBe('fogo');
    expect(elementWeakness('terra')).toBe('vento');
    expect(elementWeakness('agua')).toBe('terra');
    expect(elementWeakness('luz')).toBe('escuridao');
    expect(elementWeakness('escuridao')).toBe('luz');
    expect(elementWeakness('neutro')).toBeUndefined();
    expect(elementWeakness('x')).toBeUndefined();
  });

  it('a tendência do deck é determinística, soma 20 cartas e segue a regra dos 60%', () => {
    const a = scoutMonsterDeck(slime, slimeRegion);
    const b = scoutMonsterDeck(slime, slimeRegion);
    expect(a).toEqual(b);
    expect(a.physical + a.magical + a.support).toBe(20);
    const attacks = a.physical + a.magical;
    const expected = attacks === 0 ? 'balanced' : a.physical / attacks >= 0.6 ? 'physical' : a.magical / attacks >= 0.6 ? 'magical' : 'balanced';
    expect(a.dominant).toBe(expected);
    // Slime (cartas de monstro, 0.6.41): os 2 ataques do kit são mágicos
    // (Mergulho Gelatinoso/Engolir Inteiro) — tendência majoritariamente
    // mágica, com suporte no deck 14/6.
    expect(a.magical).toBe(14);
    expect(a.support).toBe(6);
    expect(a.dominant).toBe('magical');
    const frost = findMonsterById('elemental_de_gelo');
    const c = scoutMonsterDeck(frost.monster, frost.region);
    expect(c.physical + c.magical + c.support).toBe(20);
    expect(['physical', 'magical', 'balanced']).toContain(c.dominant);
  });

  it('as chaves de reconhecimento existem nos 3 idiomas', () => {
    expect(t('ui.hunt.scout_weakness', { element: 'Terra' })).toBe('Fraqueza: Terra');
    expect(t('ui.hunt.scout_no_weakness')).toBe('Sem fraqueza');
    expect(t('ui.hunt.posture_cautious')).toBe('Cauteloso');
    expect(t('ui.hunt.posture_ambitious_desc')).toContain('15%');
  });
});

describe('presets de deck', () => {
  it('salva o deck atual e carrega de volta', () => {
    const c = { ...hero(), deck: ['basic_01_strike', 'basic_01_strike', 'basic_02_guard'] };
    const saved = saveDeckPreset(c, 0);
    expect(saved.deckPresets?.[0]).toEqual(c.deck);
    expect(saved.deck).toEqual(c.deck);
    const changed = { ...saved, deck: ['basic_02_guard'] };
    expect(loadDeckPreset(changed, 0).deck).toEqual(c.deck);
    // Os outros espaços continuam vazios.
    expect(() => loadDeckPreset(saved, 1)).toThrow('Nenhum preset');
    expect(() => loadDeckPreset(saved, 2)).toThrow('Nenhum preset');
  });

  it('rejeita salvar deck vazio, índice fora de 0–2 e deck inválido', () => {
    expect(() => saveDeckPreset({ ...hero(), deck: [] }, 0)).toThrow('Preset inválido');
    expect(() => saveDeckPreset(hero(), 3)).toThrow('Preset inválido');
    expect(() => saveDeckPreset(hero(), -1)).toThrow('Preset inválido');
    expect(() => saveDeckPreset(hero(), 0, Array(6).fill('basic_01_strike'))).toThrow('Preset inválido');
    expect(() => saveDeckPreset(hero(), 0, ['nao_existe'])).toThrow('Preset inválido');
    expect(() => loadDeckPreset(hero(), 3)).toThrow('Preset inválido');
  });

  it('rejeita carregar preset salvo que ficou inválido', () => {
    const high = ALL_CARDS.find((x) => x.level > 0)!;
    const c = { ...hero(), deckPresets: [['nao_existe'], [high.id], ['basic_01_strike']] };
    expect(() => loadDeckPreset(c, 0)).toThrow('Preset inválido');
    // Carta de nível acima do herói (Nv 0) também é inválida no preset.
    expect(() => loadDeckPreset(c, 1)).toThrow('Preset inválido');
    expect(loadDeckPreset(c, 2).deck).toEqual(['basic_01_strike']);
  });

  it('isValidDeckPreset segue as regras do deck', () => {
    expect(isValidDeckPreset([], 0)).toBe(false);
    expect(isValidDeckPreset(Array(21).fill('basic_01_strike'), 0)).toBe(false);
    expect(isValidDeckPreset(Array(6).fill('basic_01_strike'), 0)).toBe(false);
    expect(isValidDeckPreset(['basic_01_strike', 'nao_existe'], 0)).toBe(false);
    expect(isValidDeckPreset(['basic_01_strike'], 0)).toBe(true);
    expect(isValidDeckPreset(Array(5).fill('basic_01_strike'), 0)).toBe(true);
  });
});

describe('save com postura e presets', () => {
  it('migrate preserva postura e presets válidos e descarta os inválidos', () => {
    const c = migrate({
      version: 4,
      character: { ...hero(), battlePosture: 'ambitious', deckPresets: [['basic_01_strike'], ['nao_existe'], []] },
    }).character;
    expect(c.battlePosture).toBe('ambitious');
    expect(c.deckPresets).toEqual([['basic_01_strike']]);
    const bad = migrate({
      version: 4,
      character: { ...hero(), battlePosture: 'x' as never, deckPresets: [['nao_existe']] },
    }).character;
    expect(bad.battlePosture).toBeUndefined();
    expect(bad.deckPresets).toBeUndefined();
    const empty = migrate({ version: 4, character: hero() }).character;
    expect(empty.battlePosture).toBeUndefined();
    expect(empty.deckPresets).toBeUndefined();
  });
});

describe('render da preparação', () => {
  it('a preparação mostra a postura; a tela da região, o reconhecimento; a de deck, os presets', () => {
    const c = { ...hero(), battlePosture: 'ambitious' as const, deckPresets: [['basic_01_strike', 'basic_02_guard']] };
    // Postura (0.6.33): saiu do topo da Caçar e vive na preparação.
    const fightPrepHtml = page(c, ui('cacar', undefined, { huntPrep: { monster: 'slime_azul', mode: 'single', duration: 360 } }));
    expect(fightPrepHtml).toContain('Postura de batalha');
    expect(fightPrepHtml).toContain('Ambicioso');
    expect(fightPrepHtml).toContain('Causa 15% mais dano');
    // Reconhecimento (0.6.33): na tela da região (e na preparação).
    const huntHtml = page(c, ui('cacar', undefined, { huntRegion: 'submap_01_emerald_fields' }));
    // Slime Azul (Água): fraqueza Terra.
    expect(huntHtml).toContain('Fraqueza: Terra');
    expect(huntHtml).toContain('Deck:');
    const deckHtml = page(c, ui('deck'));
    // O Deck abre na aba Cartas; os presets vivem na aba Preparação (GDD 0.6.25).
    expect(deckHtml).not.toContain('Presets de deck');
    const prepHtml = page(c, ui('deck', 'preparation'));
    expect(prepHtml).toContain('Presets de deck');
    expect(prepHtml).toContain('Espaço 1');
    expect(prepHtml).toContain('2 cartas');
    expect(prepHtml).toContain('Espaço 2');
    expect(prepHtml).toContain('Vazio');
  });
});
