// Opção 2, Fase 1 (GDD 0.6.20; renomeadas na 0.6.32): Waifu como
// companheira — desbloqueio, passiva, intervenção a cada N turnos
// (ritmo novo, 0.6.32: Mina 3, Brenna 4, Fenra 6, Elowen 6 com HP < 30%,
// Elara 7, Kassia 8), afinidade, round-trip de save com migração dos IDs antigos,
// banner de lore e efeito de clique no retrato.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID, addCardToDeck, createCharacter } from './rules';
import { register } from './guild';
import { fight, makeFighter, playerFighter, simulate, type Fighter } from './combat';
import { findMonsterById } from './monsters';
import { loadSave, migrate, saveCharacter } from './save';
import { setLanguage, t } from './i18n';
import { WAIFUS, WAIFU_ID_MAP, AFFINITY_MAX_POINTS, AFFINITY_POINTS_PER_WIN, affinityOf, affinityPointsOf, affinityProgress, affinityScale, clearWaifu, isWaifuUnlocked, selectWaifu } from './waifus';
import { waifuDescription, waifuIntervention, waifuLine, waifuLore, waifuName, waifuPassive, waifuRole, waifuTitle, waifuUnlock } from './data-names';
import { arena, page, type Replay, type UiState } from '../ui/views';

const hero = () => {
  let c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const registered = () => register({ ...hero(), level: 1 });
const ui = (pageName: string, deckTab?: 'cards' | 'preparation' | 'companion'): UiState => ({ lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '', deckTab });
const slime = findMonsterById('slime_azul').monster;
const strike = CARD_BY_ID.get('basic_01_strike')!;
const fighterWith = (waifu: Fighter['waifu'], hp = 100): Fighter =>
  makeFighter({ name: 'Teste', hp, maxHp: 100, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike), waifu });
const enemy = (hp = 1000): Fighter =>
  makeFighter({ name: 'Inimigo', hp, maxHp: hp, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike) });
const store = new Map<string, string>();
const start: Replay['start'] = [
  { name: 'Teste', maxHp: 100, maxMana: 100, hp: 100, mana: 100 },
  { name: 'Slime Azul', maxHp: 60, maxMana: 60, hp: 60, mana: 60 },
];
const replay = (over: Partial<Replay> = {}): Replay => ({
  monster: 'slime_azul', avatar: 'avatar_01', summary: [], outcome: 'victory',
  frames: [{ turn: 1, side: 'player', text: 'T1 Teste: Golpe Básico — 10 de dano.', hp: [90, 50], mana: [90, 50] }], start, step: 1, ...over,
});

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

describe('catálogo e desbloqueio', () => {
  it('são 6 Waifus, com papel, classe, cidade e intervalo de intervenção (elemento fica só nos dados)', () => {
    expect(WAIFUS).toHaveLength(6);
    expect(WAIFUS.map((w) => w.id)).toEqual(['mina', 'elowen', 'fenra', 'kassia', 'elara', 'brenna']);
    expect(WAIFUS.find((w) => w.id === 'mina')).toMatchObject({ role: 'brava', gameClass: 'renegade', element: 'luz', city: 'Verena', interval: 3 });
    expect(WAIFUS.find((w) => w.id === 'fenra')).toMatchObject({ role: 'brava', gameClass: 'physical', element: 'fogo', interval: 6 });
    expect(WAIFUS.find((w) => w.id === 'elowen')).toMatchObject({ gameClass: 'blessed', interval: 6, lowHp: true });
    expect(WAIFUS.find((w) => w.id === 'kassia')).toMatchObject({ gameClass: 'renegade', interval: 8 });
    expect(WAIFUS.find((w) => w.id === 'elara')).toMatchObject({ gameClass: 'magical', interval: 7 });
    expect(WAIFUS.find((w) => w.id === 'brenna')).toMatchObject({ gameClass: 'physical', interval: 4 });
  });

  it('Mina desbloqueia ao se registrar na Guilda (Rank F)', () => {
    expect(isWaifuUnlocked(hero(), 'mina')).toBe(false);
    expect(isWaifuUnlocked(registered(), 'mina')).toBe(true);
  });

  it('Fenra desbloqueia no Rank D', () => {
    const c = registered();
    expect(isWaifuUnlocked(c, 'fenra')).toBe(false);
    expect(isWaifuUnlocked({ ...c, guildRank: 'E' }, 'fenra')).toBe(false);
    expect(isWaifuUnlocked({ ...c, guildRank: 'D' }, 'fenra')).toBe(true);
    expect(isWaifuUnlocked({ ...c, guildRank: 'S' }, 'fenra')).toBe(true);
  });

  it('Kassia desbloqueia ao chegar a Kaelis (nível 36)', () => {
    const c = registered();
    expect(isWaifuUnlocked({ ...c, level: 35 }, 'kassia')).toBe(false);
    expect(isWaifuUnlocked({ ...c, level: 36 }, 'kassia')).toBe(true);
  });

  it('Elowen desbloqueia ao se registrar na Guilda (Rank F), junto com a Mina', () => {
    expect(isWaifuUnlocked(hero(), 'elowen')).toBe(false);
    expect(isWaifuUnlocked(registered(), 'elowen')).toBe(true);
    expect(isWaifuUnlocked({ ...hero(), level: 36 }, 'elowen')).toBe(false);
  });

  it('Elara e Brenna desbloqueiam ao chegar a Zarik (nível 71 + Rank A)', () => {
    const c = registered();
    expect(isWaifuUnlocked({ ...c, level: 71, guildRank: 'B' }, 'elara')).toBe(false);
    expect(isWaifuUnlocked({ ...c, level: 70, guildRank: 'A' }, 'elara')).toBe(false);
    expect(isWaifuUnlocked({ ...c, level: 71, guildRank: 'A' }, 'elara')).toBe(true);
    expect(isWaifuUnlocked({ ...c, level: 71, guildRank: 'A' }, 'brenna')).toBe(true);
  });

  it('ID desconhecido nunca desbloqueia', () => {
    expect(isWaifuUnlocked(registered(), 'nao_existe')).toBe(false);
  });
});

describe('escolha e afinidade', () => {
  it('selectWaifu lança erro traduzido se a Waifu estiver bloqueada', () => {
    expect(() => selectWaifu(hero(), 'mina')).toThrow(t('core.error.waifu_locked'));
    expect(() => selectWaifu(registered(), 'elara')).toThrow(t('core.error.waifu_locked'));
    expect(() => selectWaifu(registered(), 'nao_existe')).toThrow(t('core.error.waifu_unknown'));
  });

  it('selectWaifu define a ativa com afinidade 1 e a troca preserva os pontos', () => {
    const c = selectWaifu(registered(), 'mina');
    expect(c.waifu).toBe('mina');
    expect(affinityOf(c, 'mina')).toBe(1);
    expect(affinityPointsOf(c, 'mina')).toBe(0);
    const d = selectWaifu({ ...c, waifuAffinityPoints: { mina: 5000 }, guildRank: 'D' }, 'fenra');
    expect(d.waifu).toBe('fenra');
    expect(affinityOf(d, 'mina')).toBe(4);
    expect(affinityOf(d, 'fenra')).toBe(1);
  });

  it('affinityOf deriva a estrela dos pontos pelos patamares (499→1, 500→2, 1999→2, 2000→3, 4999→3, 5000→4, 9999→4, 10000→5)', () => {
    const c = registered();
    expect(affinityOf(c, 'mina')).toBe(1);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 499 } }, 'mina')).toBe(1);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 500 } }, 'mina')).toBe(2);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 1999 } }, 'mina')).toBe(2);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 2000 } }, 'mina')).toBe(3);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 4999 } }, 'mina')).toBe(3);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 5000 } }, 'mina')).toBe(4);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 9999 } }, 'mina')).toBe(4);
    expect(affinityOf({ ...c, waifuAffinityPoints: { mina: 10000 } }, 'mina')).toBe(5);
  });

  it('affinityPointsOf usa o padrão 0 e prende ao intervalo 0–10.000', () => {
    const c = registered();
    expect(affinityPointsOf(c, 'mina')).toBe(0);
    expect(affinityPointsOf({ ...c, waifuAffinityPoints: { mina: 99999 } }, 'mina')).toBe(AFFINITY_MAX_POINTS);
    expect(affinityPointsOf({ ...c, waifuAffinityPoints: { mina: -50 } }, 'mina')).toBe(0);
  });

  it('affinityProgress devolve os pontos e o próximo patamar, ou null no máximo', () => {
    const c = registered();
    expect(affinityProgress(c, 'mina')).toEqual({ points: 0, nextAt: 500, nextStar: 2 });
    expect(affinityProgress({ ...c, waifuAffinityPoints: { mina: 1250 } }, 'mina')).toEqual({ points: 1250, nextAt: 2000, nextStar: 3 });
    expect(affinityProgress({ ...c, waifuAffinityPoints: { mina: 9999 } }, 'mina')).toEqual({ points: 9999, nextAt: 10000, nextStar: 5 });
    expect(affinityProgress({ ...c, waifuAffinityPoints: { mina: 10000 } }, 'mina')).toBeNull();
  });

  it('affinityScale: ×1,00 no nível 1 e ×1,20 no nível 5', () => {
    expect(affinityScale(1)).toBe(1);
    expect(affinityScale(3)).toBeCloseTo(1.1);
    expect(affinityScale(5)).toBeCloseTo(1.2);
  });
});

describe('remover companheira', () => {
  it('clearWaifu zera a ativa e preserva os pontos de afinidade', () => {
    const c = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 5000 } };
    const d = clearWaifu(c);
    expect(d.waifu).toBeUndefined();
    expect(d.waifuAffinityPoints).toEqual({ mina: 5000 });
    expect(affinityOf(d, 'mina')).toBe(4);
  });

  it('clearWaifu sem companheira não muda nada (idempotente)', () => {
    const c = registered();
    expect(clearWaifu(c)).toBe(c);
    expect(clearWaifu(c).waifu).toBeUndefined();
  });

  it('depois de remover, a Waifu pode ser escolhida de novo com os pontos de antes', () => {
    const c = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 2000 } };
    const d = selectWaifu(clearWaifu(c), 'mina');
    expect(d.waifu).toBe('mina');
    expect(affinityOf(d, 'mina')).toBe(3);
  });

  it('sem companheira não há passiva nem bônus de crítico', () => {
    const f = playerFighter(clearWaifu(selectWaifu(registered(), 'mina')), slime);
    expect(f.mods).toEqual([]);
    expect(f.critDamageBonus).toBe(0);
    expect(f.waifu).toBeUndefined();
  });
});

describe('passiva no playerFighter', () => {
  it('Elowen +10% cura, Mina +5 Sorte, Fenra e Elara +5% dano (mods longos)', () => {
    const elowen = playerFighter(selectWaifu(registered(), 'elowen'), slime);
    expect(elowen.mods).toContainEqual(expect.objectContaining({ stat: 'healing', value: 10, flat: true, turns: 999 }));
    const mina = playerFighter(selectWaifu(registered(), 'mina'), slime);
    expect(mina.mods).toContainEqual(expect.objectContaining({ stat: 'luck', value: 5, flat: true }));
    const fenra = playerFighter({ ...registered(), guildRank: 'D', waifu: 'fenra' }, slime);
    expect(fenra.mods).toContainEqual(expect.objectContaining({ stat: 'damage', value: 5, flat: true }));
    const elara = playerFighter({ ...registered(), level: 71, guildRank: 'A', waifu: 'elara' }, slime);
    expect(elara.mods).toContainEqual(expect.objectContaining({ stat: 'damage', value: 5, flat: true }));
  });

  it('Kassia +10% dano crítico vai para critDamageBonus (não é mod)', () => {
    const f = playerFighter({ ...registered(), level: 36, waifu: 'kassia' }, slime);
    expect(f.critDamageBonus).toBe(10);
    expect(f.mods).toEqual([]);
  });

  it('Brenna +5% Poder (mod percentual)', () => {
    const brenna = playerFighter({ ...registered(), level: 71, guildRank: 'A', waifu: 'brenna' }, slime);
    expect(brenna.mods).toContainEqual(expect.objectContaining({ stat: 'power', value: 5, flat: false }));
  });

  it('sem companheira não há mods nem bônus de crítico; waifu carrega nível e afinidade', () => {
    const f = playerFighter(registered(), slime);
    expect(f.mods).toEqual([]);
    expect(f.critDamageBonus).toBe(0);
    expect(f.waifu).toBeUndefined();
    const g = playerFighter({ ...selectWaifu(registered(), 'mina'), level: 12, waifuAffinityPoints: { mina: 2000 } }, slime);
    expect(g.waifu).toEqual({ id: 'mina', affinity: 3, level: 12 });
  });
});

describe('intervenção a cada N turnos (ritmo novo, 0.6.32)', () => {
  // Tanque para lutas de 50 turnos: HP alto dos dois lados, deck só de
  // Golpe Básico (custo 0 de Mana, 35 + Poder×10 de dano) — a luta chega
  // ao empate no turno 50 e as intervenções contam exatas (intervalo 3 →
  // 16; 4 → 12; 6 → 8; 7 → 7; 8 → 6). O `rng` fixo (0,5) tira o crítico.
  const tankWith = (waifu: Fighter['waifu'], hp = 100000): Fighter =>
    makeFighter({ name: 'Teste', hp, maxHp: 100000, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike), waifu });
  const tankEnemy = (hp = 100000): Fighter =>
    makeFighter({ name: 'Inimigo', hp, maxHp: hp, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike) });
  const waifuLines = (r: { log: string[] }, name: string) => r.log.filter((l) => l.includes(name));
  const waifuTurns = (r: { frames: { waifu?: string; turn: number }[] }, id: string) =>
    r.frames.filter((f) => f.waifu === id).map((f) => f.turn);

  it('Elowen cura 25% do HP máx no turno 6 com HP < 30% e não repete no 12 (a cura a tirou de perigo)', () => {
    const r = simulate(tankWith({ id: 'elowen', affinity: 1, level: 10 }, 20000), tankEnemy(), () => 0.5);
    expect(r.outcome).toBe('draw');
    expect(r.turns).toBe(50);
    expect(r.log).toContain(t('core.combat.waifu_heal', { turn: 6, name: 'Teste', waifu: 'Elowen', amount: 25000 }));
    expect(waifuLines(r, 'Elowen')).toHaveLength(1);
    expect(waifuTurns(r, 'elowen')).toEqual([6]);
    // O quadro da intervenção (turno 6) mostra o HP já curado: ~19575 + 25000.
    const frame = r.frames.find((f) => f.waifu === 'elowen');
    expect(frame?.hp[0]).toBeGreaterThan(20000);
  });

  it('Elowen repete no próximo intervalo enquanto o HP segue abaixo de 30%', () => {
    const r = simulate(tankWith({ id: 'elowen', affinity: 1, level: 10 }, 1000), tankEnemy(), () => 0.5);
    expect(r.log).toContain(t('core.combat.waifu_heal', { turn: 6, name: 'Teste', waifu: 'Elowen', amount: 25000 }));
    expect(r.log).toContain(t('core.combat.waifu_heal', { turn: 12, name: 'Teste', waifu: 'Elowen', amount: 25000 }));
    expect(waifuLines(r, 'Elowen')).toHaveLength(2);
    expect(waifuTurns(r, 'elowen')).toEqual([6, 12]);
  });

  it('Elowen não intervém com HP acima de 30% (luta longa, HP sempre alto)', () => {
    const r = simulate(tankWith({ id: 'elowen', affinity: 1, level: 10 }), tankEnemy(), () => 0.5);
    expect(r.turns).toBe(50);
    expect(r.log.some((l) => l.includes('Elowen'))).toBe(false);
  });

  it('Elara intervém a cada 7 turnos: dano (Nv×9,6 + Poder×10,8) + Queimadura', () => {
    const r = simulate(tankWith({ id: 'elara', affinity: 1, level: 10 }), tankEnemy(), () => 0.5);
    expect(r.turns).toBe(50);
    expect(r.log).toContain(t('core.combat.waifu_damage', { turn: 7, name: 'Teste', waifu: 'Elara', damage: 150 }));
    expect(r.log).toContain(t('core.combat.waifu_damage', { turn: 14, name: 'Teste', waifu: 'Elara', damage: 150 }));
    expect(waifuLines(r, 'Elara')).toHaveLength(7);
    expect(waifuTurns(r, 'elara')).toEqual([7, 14, 21, 28, 35, 42, 49]);
  });

  it('Kassia intervém a cada 8 turnos: destrói as barreiras antes do dano', () => {
    const p = tankWith({ id: 'kassia', affinity: 1, level: 10 });
    const e = tankEnemy();
    // Barreira só mágica: os Golpes Básicos (físicos) não a tocam, então
    // ela chega intacta ao turno 8 e a Kassia a destrói antes do dano.
    e.shields.push({ value: 500, turns: 999, vs: 'magical', reflect: 0, counter: 0, critGuard: 0 });
    const r = simulate(p, e, () => 0.5);
    expect(r.log).toContain(t('core.combat.waifu_shatter', { turn: 8, name: 'Teste', waifu: 'Kassia', target: 'Inimigo', damage: 172 }));
    expect(waifuLines(r, 'Kassia')).toHaveLength(6);
    expect(waifuTurns(r, 'kassia')).toEqual([8, 16, 24, 32, 40, 48]);
    expect(e.shields).toEqual([]);
  });

  it('Fenra intervém a cada 6 turnos: dano + barreira só física (Nv×6,4 + Resistência×8,4)', () => {
    const r = simulate(tankWith({ id: 'fenra', affinity: 1, level: 10 }), tankEnemy(), () => 0.5);
    const line = t('core.combat.waifu_guard', { turn: 6, name: 'Teste', waifu: 'Fenra', damage: 150, value: 106 });
    expect(r.log).toContain(line);
    expect(waifuLines(r, 'Fenra')).toHaveLength(8);
    expect(waifuTurns(r, 'fenra')).toEqual([6, 12, 18, 24, 30, 36, 42, 48]);
    // O quadro da intervenção mostra a barreira física ativa do herói (106).
    const frame = r.frames.find((f) => f.waifu === 'fenra');
    expect(frame?.shield?.[0]).toBe(106);
  });

  it('Brenna intervém a cada 4 turnos: dano + −20% Poder do alvo, sem barreira', () => {
    const r = simulate(tankWith({ id: 'brenna', affinity: 1, level: 10 }), tankEnemy(), () => 0.5);
    const line = t('core.combat.waifu_weaken', { turn: 4, name: 'Teste', waifu: 'Brenna', damage: 121, target: 'Inimigo' });
    expect(r.log).toContain(line);
    expect(line).not.toContain('barreira');
    expect(waifuLines(r, 'Brenna')).toHaveLength(12);
    expect(waifuTurns(r, 'brenna')).toEqual([4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48]);
  });

  it('Mina intervém a cada 3 turnos: destrói metade da barreira do alvo antes do dano (Sabotagem)', () => {
    const p = tankWith({ id: 'mina', affinity: 1, level: 10 });
    const e = tankEnemy();
    // Barreira só mágica: os Golpes Básicos (físicos) dos turnos 1–2 não a
    // tocam, então ela chega intacta ao turno 3 — 100 → 50 destruídos, e o
    // dano 95 é absorvido pelos 50 restantes: 45 passam para o HP.
    e.shields.push({ value: 100, turns: 999, vs: 'magical', reflect: 0, counter: 0, critGuard: 0 });
    const r = simulate(p, e, () => 0.5);
    const line = t('core.combat.waifu_barrier_break', { turn: 3, name: 'Teste', waifu: 'Mina', damage: 45, target: 'Inimigo', value: 50 });
    expect(r.log).toContain(line);
    expect(waifuLines(r, 'Mina')).toHaveLength(16);
    expect(waifuTurns(r, 'mina')).toEqual([3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48]);
    expect(e.shields).toEqual([]);
    expect(e.mods.some((m) => m.stat === 'power')).toBe(false);
  });

  it('Mina sem barreira no alvo: só o dano, sem enfraquecer (Sabotagem)', () => {
    const p = tankWith({ id: 'mina', affinity: 1, level: 10 });
    const e = tankEnemy();
    const r = simulate(p, e, () => 0.5);
    const line = t('core.combat.waifu_damage', { turn: 3, name: 'Teste', waifu: 'Mina', damage: 95 });
    expect(r.log).toContain(line);
    expect(r.log).not.toContain(t('core.combat.waifu_weaken', { turn: 3, name: 'Teste', waifu: 'Mina', damage: 95, target: 'Inimigo' }));
    expect(waifuLines(r, 'Mina')).toHaveLength(16);
    expect(e.mods.some((m) => m.stat === 'power')).toBe(false);
  });

  it('sem chegar ao intervalo não há intervenção (luta acaba no turno 1)', () => {
    const r = simulate(fighterWith({ id: 'elara', affinity: 1, level: 10 }, 100), enemy(1), () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.log.some((l) => l.includes('Elara'))).toBe(false);
  });

  it('afinidade escala a intervenção (×1,20 no nível 5)', () => {
    const r = simulate(tankWith({ id: 'elowen', affinity: 5, level: 10 }, 20000), tankEnemy(), () => 0.5);
    // 25% de 100000 × 1,20 = 30000 de cura, no turno 6 (primeiro intervalo).
    expect(r.log).toContain(t('core.combat.waifu_heal', { turn: 6, name: 'Teste', waifu: 'Elowen', amount: 30000 }));
  });
});

describe('afinidade por pontos (0.6.32)', () => {
  it('+10 pontos por vitória manual com a Waifu equipada, acumulando', () => {
    const r = fight(selectWaifu(registered(), 'mina'), 'slime_azul', () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.character.waifuAffinityPoints?.mina).toBe(AFFINITY_POINTS_PER_WIN);
    expect(affinityOf(r.character, 'mina')).toBe(1);
    // Descansa entre as lutas: com o kit próprio (0.6.41) o Slime se cura e
    // devolve dano, e o herói do fixture (deck de 4 cartas, Poder 0) sai
    // machucado da primeira — o que este teste mede é o acúmulo de afinidade.
    const r2 = fight({ ...r.character, hp: r.character.maxHp, mana: r.character.maxMana }, 'slime_azul', () => 0.5);
    expect(r2.outcome).toBe('victory');
    expect(r2.character.waifuAffinityPoints?.mina).toBe(2 * AFFINITY_POINTS_PER_WIN);
  });

  it('a estrela sobe no patamar: 490 + 10 pontos dão 500 e 2 estrelas', () => {
    const c = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 490 } };
    const r = fight(c, 'slime_azul', () => 0.5);
    expect(r.character.waifuAffinityPoints?.mina).toBe(500);
    expect(affinityOf(r.character, 'mina')).toBe(2);
  });

  it('teto 10.000: vitória com afinidade máxima não passa de 10.000 pontos', () => {
    const c = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 10000 } };
    const r = fight(c, 'slime_azul', () => 0.5);
    expect(r.character.waifuAffinityPoints?.mina).toBe(AFFINITY_MAX_POINTS);
    expect(affinityOf(r.character, 'mina')).toBe(5);
  });

  it('sem companheira não há ganho de afinidade', () => {
    const r = fight(registered(), 'slime_azul', () => 0.5);
    expect(r.character.waifuAffinityPoints).toBeUndefined();
  });
});

describe('save: round-trip, validação e migração dos IDs antigos (0.6.32)', () => {
  it('saveCharacter → loadSave preserva waifu e pontos de afinidade', () => {
    const c = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 2000 } };
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.waifu).toBe('mina');
    expect(loaded.character.waifuAffinityPoints).toEqual({ mina: 2000 });
    expect(affinityOf(loaded.character, 'mina')).toBe(3);
  });

  it('migrate descarta ID desconhecido e normaliza os pontos (0–10.000)', () => {
    const base = { version: 4, character: hero() };
    expect(migrate({ ...base, character: { ...hero(), waifu: 'nao_existe' } }).character.waifu).toBeUndefined();
    const m = migrate({ ...base, character: { ...hero(), waifu: 'mina', waifuAffinityPoints: { mina: 15000, elowen: 0, nao_existe: 300 } } }).character;
    expect(m.waifuAffinityPoints).toEqual({ mina: 10000 });
    expect(migrate({ ...base, character: { ...hero(), waifuAffinityPoints: {} } }).character.waifuAffinityPoints).toBeUndefined();
    expect(migrate(base).character.waifu).toBeUndefined();
  });

  it('IDs antigos (0.6.20–0.6.29) migram para os novos sem perder a ativa nem a afinidade', () => {
    expect(WAIFU_ID_MAP).toEqual({ elena: 'mina', ignis_lia: 'fenra', sylphie: 'kassia', morgana: 'elara', freya: 'elowen', kaelen: 'brenna' });
    const base = { version: 4, character: hero() };
    const m = migrate({ ...base, character: { ...hero(), waifu: 'elena', waifuAffinity: { elena: 3, kaelen: 5, freya: 2 } } }).character;
    expect(m.waifu).toBe('mina');
    // Estrelas antigas viram os pontos do patamar (3→2.000, 5→10.000, 2→500).
    expect(m.waifuAffinityPoints).toEqual({ mina: 2000, brenna: 10000, elowen: 500 });
    expect(affinityOf(m, 'mina')).toBe(3);
    expect(affinityOf(m, 'brenna')).toBe(5);
    // ID antigo sem afinidade migra a ativa e zera o mapa.
    const n = migrate({ ...base, character: { ...hero(), waifu: 'morgana' } }).character;
    expect(n.waifu).toBe('elara');
    expect(n.waifuAffinityPoints).toBeUndefined();
    // 1 estrela vira 0 pontos e some do mapa (padrão 0 = 1 estrela).
    const o = migrate({ ...base, character: { ...hero(), waifuAffinity: { elena: 1 } } }).character;
    expect(o.waifuAffinityPoints).toBeUndefined();
    expect(affinityOf(o, 'mina')).toBe(1);
  });
});

describe('i18n e UI', () => {
  it('nomes, papéis e desbloqueios traduzem nos 3 idiomas', () => {
    expect(waifuName('mina')).toBe('Mina');
    expect(waifuRole('mina')).toBe('Brava');
    expect(waifuDescription('mina')).toContain('+5 de Sorte');
    expect(waifuUnlock('mina')).toBe('Registro na Guilda (Rank F)');
    expect(waifuUnlock('elowen')).toBe('Registro na Guilda (Rank F)');
    setLanguage('en');
    expect(waifuRole('mina')).toBe('Fierce');
    expect(waifuDescription('mina')).toContain('+5 Luck');
    expect(waifuUnlock('mina')).toContain('Guild');
    expect(waifuUnlock('elowen')).toContain('Guild');
    setLanguage('es');
    expect(waifuRole('mina')).toBe('Brava');
    expect(waifuUnlock('fenra')).toContain('Gremio');
    expect(waifuDescription('kassia')).toContain('daño crítico');
  });

  it('passiva e intervenção se separam da descrição nos 3 idiomas', () => {
    expect(waifuPassive('mina')).toBe('+5 de Sorte.');
    expect(waifuIntervention('mina')).toContain('destrói 50% da barreira atual do alvo');
    setLanguage('en');
    expect(waifuPassive('elara')).toBe('+5% damage.');
    expect(waifuIntervention('elara')).toContain('magic damage');
    setLanguage('es');
    expect(waifuPassive('mina')).toBe('+5 de Suerte.');
    expect(waifuIntervention('mina')).toContain('destruye el 50% de la barrera actual del objetivo');
  });

  it('títulos, lore e falas de clique existem nos 3 idiomas', () => {
    expect(waifuTitle('mina')).toBe('A Garçonete das Sombras');
    expect(waifuLore('mina')[0]).toContain('taverna da Guilda');
    expect(waifuLore('mina')[1]).toContain('Renegada');
    expect(waifuLine('mina', 2)).toBe('Vi você olhando. Cuidado, eu anoto tudo.');
    expect(waifuTitle('brenna')).toBe('A Espada que Não Espera');
    expect(waifuLore('brenna')[0]).toContain('Zarik');
    setLanguage('en');
    expect(waifuTitle('mina')).toBe('The Waitress of Shadows');
    expect(waifuLine('elowen', 1)).toBe('Breathe. The fight passes, you stay.');
    setLanguage('es');
    expect(waifuTitle('elowen')).toBe('La Voz Serena del Tomo');
    expect(waifuLine('fenra', 3)).toContain('manada');
  });

  it('a escolha das 6 Waifus vive na aba Companheira do Deck; o Herói não lista mais', () => {
    const html = page(registered(), ui('deck', 'companion'));
    expect(html).toContain('Companheira');
    expect(html).toContain('Mina');
    expect(html).toContain('Elara');
    expect(html).toContain('Bloqueada');
    expect(html).toContain('Nível 71');
    expect(html).toContain('data-waifu="mina"');
    expect(html).toContain('Escolher');
    expect(html).toContain('Conhecer');
    expect(html).toContain('data-modal="waifu:mina"');
    expect(html).toContain('data-waifu-say="mina"');
    expect(page(registered(), ui('personagem'))).not.toContain('data-waifu=');
    expect(page(registered(), ui('personagem'))).not.toContain('Companheira');
  });

  it('aba Cartas do Deck não mostra a seleção; aba Preparação mostra os presets', () => {
    expect(page(registered(), ui('deck', 'cards'))).toContain('Cartas equipadas');
    expect(page(registered(), ui('deck', 'cards'))).not.toContain('data-waifu=');
    expect(page(registered(), ui('deck', 'preparation'))).toContain('Presets de deck');
  });

  it('após escolher, a ficha mostra só a ativa e sua afinidade', () => {
    const c = selectWaifu(registered(), 'mina');
    const html = page(c, ui('personagem'));
    expect(html).toContain('Companheira ativa: Mina · Afinidade 1');
    expect(html).toContain('0 / 500 pontos para 2 estrelas');
    expect(html).toContain('Ativa');
    expect(html).toContain('Trocar no Deck');
    expect(html).not.toContain('data-waifu=');
  });

  it('o card mostra o progresso em pontos até a próxima estrela, e o máximo na 5ª', () => {
    const c = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 1250 } };
    expect(page(c, ui('personagem'))).toContain('Companheira ativa: Mina · Afinidade 2');
    expect(page(c, ui('personagem'))).toContain('1.250 / 2.000 pontos para 3 estrelas');
    const max = { ...selectWaifu(registered(), 'mina'), waifuAffinityPoints: { mina: 10000 } };
    expect(page(max, ui('personagem'))).toContain('Afinidade 5');
    expect(page(max, ui('personagem'))).toContain('Afinidade máxima');
    expect(page(max, ui('personagem'))).not.toContain('pontos para');
    setLanguage('en');
    expect(page(c, ui('personagem'))).toContain('1,250 / 2,000 points to 3 stars');
    expect(page(max, ui('personagem'))).toContain('Max affinity');
    setLanguage('es');
    expect(page(c, ui('personagem'))).toContain('1250 / 2000 puntos para 3 estrellas');
    expect(page(max, ui('personagem'))).toContain('Afinidad máxima');
  });

  it('o card mostra a classe, não o elemento (regra: só monstros/chefes têm elemento)', () => {
    const html = page(registered(), ui('deck', 'companion'));
    expect(html).toContain('Brava · Renegada · Verena');
    expect(html).toContain('Brava · Física · Verena');
    expect(html).not.toContain('Brava · Luz · Verena');
    expect(html).not.toContain('Brava · Fogo · Verena');
    setLanguage('en');
    const enHtml = page(registered(), ui('deck', 'companion'));
    expect(enHtml).toContain('Fierce · Renegade · Verena');
    expect(enHtml).not.toContain('Fierce · Light · Verena');
  });

  it('botão Remover na ativa: no resumo do Herói e na aba Companheira; depois de remover, o Herói não mostra card', () => {
    const c = selectWaifu(registered(), 'mina');
    expect(page(c, ui('personagem'))).toContain('Remover');
    expect(page(c, ui('personagem'))).toContain('data-waifu-remove');
    expect(page(c, ui('deck', 'companion'))).toContain('Remover');
    expect(page(c, ui('deck', 'companion'))).toContain('data-waifu-remove');
    const cleared = clearWaifu(c);
    expect(page(cleared, ui('personagem'))).not.toContain('Companheira');
    expect(page(cleared, ui('personagem'))).not.toContain('data-waifu-remove');
    expect(page(cleared, ui('deck', 'companion'))).not.toContain('data-waifu-remove');
  });
});

describe('banner de lore da Waifu (0.6.32)', () => {
  // O modal vem depois da grade na página: as asserções miram só o trecho
  // do modal, senão o card da grade (atrás) satisfaria o teste à toa.
  const modalHtml = (html: string) => html.split('modal waifu-card')[1] ?? '';
  it('o modal mostra retrato, título, chips, lore, passiva, intervenção e Escolher', () => {
    const html = page(registered(), { ...ui('deck', 'companion'), modal: 'waifu:mina' });
    const modal = modalHtml(html);
    expect(modal).toContain('A Garçonete das Sombras');
    expect(modal).toContain('taverna da Guilda');
    expect(modal).toContain('Renegada');
    expect(modal).toContain('Verena');
    expect(modal).toContain('+5 de Sorte');
    expect(modal).toContain('destrói 50% da barreira atual do alvo');
    expect(modal).toContain('IMG_WAIFU_MINA');
    expect(modal).toContain('data-waifu="mina"');
    expect(modal).toContain('0 / 500 pontos para 2 estrelas');
  });

  it('o banner da bloqueada mostra o requisito em vez de Escolher', () => {
    const html = page(registered(), { ...ui('deck', 'companion'), modal: 'waifu:brenna' });
    const modal = modalHtml(html);
    expect(modal).toContain('A Espada que Não Espera');
    expect(modal).toContain('Bloqueada');
    expect(modal).toContain('Nível 71');
    expect(modal).not.toContain('data-waifu="brenna"');
  });

  it('depois de escolher no banner, a ativa aparece com Afinidade', () => {
    const c = selectWaifu(registered(), 'mina');
    const html = page(c, { ...ui('deck', 'companion'), modal: 'waifu:mina' });
    const modal = modalHtml(html);
    expect(modal).toContain('Companheira ativa: Mina · Afinidade 1');
    expect(modal).toContain('Remover');
  });
});

describe('efeito de clique no retrato (0.6.32)', () => {
  it('o card com a fala ativa mostra o balão, as faíscas e o brilho da classe', () => {
    const state = { ...ui('deck', 'companion'), waifuSay: { id: 'mina', line: 'Vi você olhando. Cuidado, eu anoto tudo.' } };
    const html = page(registered(), state);
    expect(html).toContain('Vi você olhando. Cuidado, eu anoto tudo.');
    expect(html).toContain('waifu-say');
    expect(html).toContain('cheer-renegade');
    expect(html).toContain('✦ ✦ ✦');
  });

  it('sem fala ativa nenhum card brilha e o retrato continua clicável', () => {
    const html = page(registered(), ui('deck', 'companion'));
    expect(html).not.toContain('<p class="waifu-say">');
    expect(html).not.toContain('cheer cheer-');
    expect(html).toContain('data-waifu-say="elowen"');
  });

  it('o chip da arena virou botão clicável com a fala da Waifu', () => {
    const html = arena(replay({ waifu: 'elowen' }));
    expect(html).toContain('data-waifu-say="elowen"');
    expect(html).toContain('Elowen');
    expect(html).toContain('<button type="button" class="waifu-chip');
  });
});
