// Notas de arena (GDD 0.6.30): revanche na vitória, Estatísticas,
// mini-log fora da tela da luta e cartas lado a lado por turno.
// Só apresentação + a guarda da revanche — nenhum número de combate muda.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID, createCharacter } from './rules';
import { fightStats, makeFighter, rematchBlock, simulate, type Frame, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { arena, type Replay } from '../ui/views';

const strike = CARD_BY_ID.get('basic_01_strike')!;
const aura = CARD_BY_ID.get('basic_03_aura')!;
const spark = CARD_BY_ID.get('mage_01_spark')!;
const start: Replay['start'] = [
  { name: 'Teste', maxHp: 100, maxMana: 100, hp: 100, mana: 100 },
  { name: 'Slime Azul', maxHp: 60, maxMana: 60, hp: 60, mana: 60 },
];
const frame = (over: Partial<Frame> = {}): Frame => ({
  turn: 1, side: 'player', text: 'T1 Teste: jogada.', hp: [90, 50], mana: [90, 50], ...over,
});
const replay = (over: Partial<Replay> = {}): Replay => ({
  monster: 'slime_azul', avatar: 'avatar_01', summary: [], outcome: 'victory',
  frames: [frame()], start, step: 1, ...over,
});
const hero = (over: Partial<ReturnType<typeof createCharacter>> = {}) => ({
  ...createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' }),
  deck: Array(20).fill('basic_01_strike'), hp: 100, maxHp: 100, mana: 100, maxMana: 100, ...over,
});
const fighterWith = (waifu: Fighter['waifu'], hp = 100, stats: Partial<Fighter> = {}): Fighter =>
  makeFighter({ name: 'Teste', hp, maxHp: 100, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike), waifu, ...stats });
const enemy = (hp = 1000, stats: Partial<Fighter> = {}): Fighter =>
  makeFighter({ name: 'Inimigo', hp, maxHp: hp, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike), ...stats });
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

describe('revanche (Nota 1)', () => {
  it('herói pronto pode lutar de novo contra o mesmo monstro', () => {
    expect(rematchBlock(hero(), 'slime_azul')).toBe('');
  });

  it('HP abaixo de 25% bloqueia a revanche com o motivo da caça', () => {
    expect(rematchBlock(hero({ hp: 10 }), 'slime_azul')).toContain('HP abaixo de 25%');
  });

  it('sem deck, a revanche bloqueia com o motivo da caça', () => {
    expect(rematchBlock(hero({ deck: [] }), 'slime_azul')).toContain('Equipe pelo menos 1 carta');
  });

  it('Mana 0 bloqueia a revanche quando a carta mais barata custa Mana', () => {
    // A Aura Protetora custa 15 de Mana — com Mana 0 nenhuma carta é jogável.
    expect(rematchBlock(hero({ deck: Array(20).fill('basic_03_aura'), mana: 0 }), 'slime_azul')).toContain('Mana insuficiente');
  });

  it('com carta de custo 0 no deck, Mana 0 não bloqueia (o Golpe Básico é jogável)', () => {
    expect(rematchBlock(hero({ mana: 0 }), 'slime_azul')).toBe('');
  });

  it('chefe devolve "boss" — o botão nem aparece (cooldown do Lote 2)', () => {
    // O 'boss' só vale com o cooldown ativo: sem `bossFoughtAt` não há
    // cooldown e a revanche segue as guardas normais.
    expect(rematchBlock(hero({ bossFoughtAt: Date.now() }), 'minotauro_de_pedra')).toBe('boss');
  });

  it('na vitória da caça normal, o fim de luta mostra Lutar novamente e Voltar a Caçar', () => {
    const html = arena(replay());
    expect(html).toContain('data-replay="again"');
    expect(html).toContain('Lutar novamente');
    expect(html).toContain('Voltar a Caçar');
    expect(html).not.toContain('Registro completo');
  });

  it('na derrota, só Voltar a Caçar — sem revanche', () => {
    const html = arena(replay({ outcome: 'defeat' }));
    expect(html).not.toContain('data-replay="again"');
    expect(html).toContain('Voltar a Caçar');
  });

  it('contra chefe ou em exame, a revanche não aparece', () => {
    // O bloqueio da revanche é calculado na criação do replay (`main.ts`):
    // chefe em cooldown chega aqui como `rematch: 'boss'`.
    expect(arena(replay({ monster: 'minotauro_de_pedra', rematch: 'boss' }))).not.toContain('data-replay="again"');
    expect(arena(replay({ kind: 'exam' }))).not.toContain('data-replay="again"');
    expect(arena(replay({ kind: 'duel' }))).not.toContain('data-replay="again"');
  });

  it('com bloqueio, o botão de revanche fica desabilitado com o motivo', () => {
    const html = arena(replay({ rematch: 'HP abaixo de 25%. Descanse antes de lutar.' }));
    expect(html).toContain('data-replay="again"');
    expect(html).toContain('disabled');
    expect(html).toContain('HP abaixo de 25%. Descanse antes de lutar.');
  });

  it('rótulos em EN/ES: Fight again/Back to Hunt e Luchar de nuevo/Volver a cazar', () => {
    setLanguage('en');
    const en = arena(replay());
    expect(en).toContain('Fight again');
    expect(en).toContain('Back to Hunt');
    setLanguage('es');
    const es = arena(replay());
    expect(es).toContain('Luchar de nuevo');
    expect(es).toContain('Volver a cazar');
  });
});

describe('Estatísticas (Nota 2)', () => {
  it('fightStats soma dano, críticos e cartas dos Frames e lê as barreiras do último Frame', () => {
    const frames = [
      frame({ turn: 1, side: 'player', card: 'basic_01_strike', hp: [100, 40], mana: [95, 60], crit: true, text: 'T1 Teste: jogada 1.' }),
      frame({ turn: 1, side: 'enemy', card: 'basic_01_strike', hp: [80, 40], mana: [95, 55], text: 'T1 Teste: jogada 2.' }),
      frame({ turn: 2, side: 'player', card: 'basic_03_aura', hp: [80, 40], mana: [90, 55], shield: [90, 0], barriers: { used: [1, 0], value: [90, 0], absorbed: [0, 0] }, text: 'T2 Teste: jogada 3.' }),
    ];
    const s = fightStats(frames, start);
    expect(s.turns).toBe(2);
    expect(s.player.damageDealt).toBe(20);
    expect(s.player.damageTaken).toBe(20);
    expect(s.enemy.damageDealt).toBe(20);
    expect(s.enemy.damageTaken).toBe(20);
    expect(s.player.crits).toBe(1);
    expect(s.enemy.crits).toBe(0);
    expect(s.player.cardsPlayed).toBe(2);
    expect(s.enemy.cardsPlayed).toBe(1);
    expect(s.player.barriersUsed).toBe(1);
    expect(s.player.barrierValue).toBe(90);
    expect(s.player.barrierAbsorbed).toBe(0);
    expect(s.player.waifuInterventions).toBe(0);
  });

  it('a cura não desconta dano: HP recuperado não vira dano negativo', () => {
    const frames = [
      frame({ turn: 1, side: 'player', hp: [100, 60], text: 'T1 Teste: jogada 1.' }),
      frame({ turn: 1, side: 'enemy', hp: [100, 60], text: 'T1 Teste: cura.' }),
    ];
    const s = fightStats(frames, start);
    expect(s.player.damageTaken).toBe(0);
    expect(s.enemy.damageDealt).toBe(0);
  });

  it('numa luta real com Aura, as barreiras entram nas estatísticas (usadas, valor e absorvido)', () => {
    const r = simulate(
      fighterWith(undefined, 100, { resistance: 3, deck: Array(20).fill(aura) }),
      enemy(1000, { power: 50, deck: Array(20).fill(spark) }), () => 0.5,
    );
    expect(r.frames.some((f) => f.shieldBroke)).toBe(true);
    const s = fightStats(r.frames, r.start);
    expect(s.player.barriersUsed).toBeGreaterThan(0);
    expect(s.player.barrierValue).toBeGreaterThan(0);
    expect(s.player.barrierAbsorbed).toBeGreaterThan(0);
    expect(s.player.damageTaken).toBeGreaterThan(0);
    expect(s.turns).toBeGreaterThan(0);
  });

  it('a tela de Estatísticas mostra o comparativo e volta à luta', () => {
    const html = arena(replay({ stats: true }));
    expect(html).toContain('battle-stats');
    expect(html).toContain('Estatísticas da luta');
    expect(html).toContain('Dano causado');
    expect(html).toContain('Dano recebido');
    expect(html).toContain('Barreiras usadas');
    expect(html).toContain('Valor total absorvido');
    expect(html).toContain('Críticos');
    expect(html).toContain('Cartas jogadas');
    expect(html).toContain('Turnos');
    expect(html).toContain('Voltar à luta');
    expect(html).not.toContain('data-replay="flee"');
  });

  it('o botão Estatísticas aparece durante a luta, ao lado de Fugir e Log', () => {
    const html = arena(replay({ frames: [frame(), frame({ turn: 2, text: 'T2 Teste: jogada.' })], step: 1 }));
    expect(html).toContain('data-replay="stats"');
    expect(html).toContain('Estatísticas');
    expect(html).toContain('data-replay="flee"');
    expect(html).toContain('data-replay="log"');
  });

  it('rótulos em EN: Statistics e Damage dealt', () => {
    setLanguage('en');
    const html = arena(replay({ stats: true }));
    expect(html).toContain('Battle statistics');
    expect(html).toContain('Damage dealt');
  });
});

describe('cartas lado a lado por turno (Nota 4)', () => {
  it('as cartas do turno aparecem lado a lado e a faixa mostra a última de cada lado', () => {
    const frames = [
      frame({ turn: 1, side: 'player', card: 'phys_01_heavy_slash', text: 'T1 Teste: jogada 1.' }),
      frame({ turn: 1, side: 'enemy', card: 'mage_01_spark', hp: [90, 30], text: 'T1 Teste: jogada 2.' }),
    ];
    const html = arena(replay({ frames, step: 2 }));
    expect(html).toContain('turn-cards');
    expect(html).toContain('Corte Pesado');
    expect(html).toContain('Faísca Arcana');
    expect(html).toContain('last-cards');
    expect(html).toContain('Últimas cartas');
    expect(html).toContain('Você');
    expect(html).toContain('Oponente');
  });

  it('a faixa mostra só a última carta de cada lado — a anterior some', () => {
    const frames = [
      frame({ turn: 1, side: 'player', card: 'basic_01_strike', text: 'T1 Teste: jogada 1.' }),
      frame({ turn: 1, side: 'enemy', card: 'mage_01_spark', hp: [90, 30], text: 'T1 Teste: jogada 2.' }),
      frame({ turn: 2, side: 'player', card: 'phys_01_heavy_slash', hp: [85, 30], text: 'T2 Teste: jogada 3.' }),
    ];
    const html = arena(replay({ frames, step: 3 }));
    expect(html).toContain('Corte Pesado');
    expect(html).toContain('Faísca Arcana');
    expect(html).not.toContain('Golpe Básico');
  });

  it('a faixa não revela a próxima jogada: só contam os passos já exibidos', () => {
    const frames = [
      frame({ turn: 1, side: 'player', card: 'phys_01_heavy_slash', text: 'T1 Teste: jogada 1.' }),
      frame({ turn: 1, side: 'enemy', card: 'mage_01_spark', hp: [90, 30], text: 'T1 Teste: jogada 2.' }),
    ];
    const html = arena(replay({ frames, step: 1 }));
    expect(html).toContain('Corte Pesado');
    expect(html).not.toContain('Faísca Arcana');
    expect(html).toContain('Nenhuma carta ainda');
  });
});
