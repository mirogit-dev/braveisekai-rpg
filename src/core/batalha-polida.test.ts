// Batalha polida (GDD 0.6.26): arena sem Pular (só Fugir + velocidade 2×),
// chip e destaque da companheira, carta sem rótulo IMG_CARD_* e passo da
// intervenção marcado no `Frame`. Só apresentação — nenhum número de combate muda.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID } from './rules';
import { makeFighter, simulate, type Frame, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { arena, type Replay } from '../ui/views';

const strike = CARD_BY_ID.get('basic_01_strike')!;
const start: Replay['start'] = [
  { name: 'Teste', maxHp: 100, maxMana: 100, hp: 100, mana: 100 },
  { name: 'Slime Azul', maxHp: 60, maxMana: 60, hp: 60, mana: 60 },
];
const frame = (over: Partial<Frame> = {}): Frame => ({
  turn: 1, side: 'player', text: 'T1 Teste: Golpe Básico — 10 de dano.', hp: [90, 50], mana: [90, 50], ...over,
});
const replay = (over: Partial<Replay> = {}): Replay => ({
  monster: 'slime_azul', avatar: 'avatar_01', summary: [], outcome: 'victory',
  frames: [frame()], start, step: 1, fast: false, ...over,
});
const fighterWith = (waifu: Fighter['waifu'], hp = 100): Fighter =>
  makeFighter({ name: 'Teste', hp, maxHp: 100, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike), waifu });
const enemy = (hp = 1000): Fighter =>
  makeFighter({ name: 'Inimigo', hp, maxHp: hp, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike) });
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

describe('passo da intervenção marcado no Frame', () => {
  it('Elena com HP < 30% marca 1x o passo com waifu: elena, sem mudar o texto', () => {
    const r = simulate(fighterWith({ id: 'elena', affinity: 1, level: 1 }, 20), enemy(), () => 0.5);
    const marked = r.frames.filter((f) => f.waifu);
    expect(marked).toHaveLength(1);
    expect(marked[0].waifu).toBe('elena');
    expect(marked[0].text).toContain('Elena');
    expect(r.outcome).toBeDefined();
  });

  it('sem companheira, nenhum passo carrega a marca', () => {
    const r = simulate(fighterWith(undefined, 20), enemy(), () => 0.5);
    expect(r.frames.every((f) => f.waifu === undefined)).toBe(true);
  });

  it('Elena com HP cheio e luta decidida no turno 1 não dispara (gatilho intacto)', () => {
    const r = simulate(fighterWith({ id: 'elena', affinity: 1, level: 1 }, 100), enemy(1), () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.frames.every((f) => f.waifu === undefined)).toBe(true);
  });
});

describe('arena sem Pular, com Fugir e 2×', () => {
  it('não há botão Pular; há Fugir e velocidade com estado ativo visível', () => {
    const html = arena(replay());
    expect(html).not.toContain('data-replay="skip"');
    expect(html).not.toContain('Pular');
    expect(html).toContain('data-replay="flee"');
    expect(html).toContain('Fugir');
    expect(html).toContain('data-replay="speed"');
    expect(html).toContain('Velocidade 1×');
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain('aria-pressed="true"');
  });

  it('em 2× o botão de velocidade fica ativo (primary + aria-pressed)', () => {
    const html = arena(replay({ fast: true }));
    expect(html).toContain('Velocidade 2×');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('<button class="btn small primary" data-replay="speed"');
  });

  it('rótulos em EN/ES: Flee/Intervention ready e Huir/Intervención lista', () => {
    setLanguage('en');
    const en = arena(replay({ waifu: 'elena' }));
    expect(en).toContain('Flee');
    expect(en).toContain('Intervention ready');
    setLanguage('es');
    const es = arena(replay({ waifu: 'elena' }));
    expect(es).toContain('Huir');
    expect(es).toContain('Intervención lista');
  });
});

describe('chip e destaque da companheira', () => {
  it('sem companheira não há chip nem destaque', () => {
    const html = arena(replay());
    expect(html).not.toContain('waifu-chip');
    expect(html).not.toContain('waifu-spotlight');
  });

  it('com Elena ativa o chip mostra nome, passiva e Intervenção pronta', () => {
    const html = arena(replay({ waifu: 'elena' }));
    expect(html).toContain('waifu-chip');
    expect(html).toContain('Elena');
    expect(html).toContain('Passiva');
    expect(html).toContain('Intervenção pronta');
    expect(html).not.toContain('waifu-spotlight');
  });

  it('no passo da intervenção o destaque aparece e o chip vira Usada', () => {
    const html = arena(replay({ waifu: 'elena', frames: [frame({ waifu: 'elena', text: 'T1 Teste: Elena — cura.' })] }));
    expect(html).toContain('waifu-spotlight');
    expect(html).toContain('Intervenção!');
    expect(html).toContain('Elena');
    expect(html).toContain('Intervenção usada');
    expect(html).not.toContain('Intervenção pronta');
  });

  it('o mini-log traz as últimas entradas e destaca a intervenção', () => {
    const frames = [frame({ text: 'T1 Teste: Golpe.' }), frame({ turn: 1, waifu: 'elena', text: 'T1 Teste: Elena — cura.' })];
    const html = arena(replay({ waifu: 'elena', frames, step: 2 }));
    expect(html).toContain('mini-log');
    expect(html).toContain('class="waifu-line"');
    expect(html).toContain('T1 Teste: Elena — cura.');
  });
});

describe('carta jogada e barras', () => {
  it('a carta jogada não mostra o rótulo IMG_CARD_* (ícone limpo sem arte)', () => {
    // Corte Pesado (física) não tem arte entregue — é o caso do rótulo cru.
    const html = arena(replay({ frames: [frame({ card: 'phys_01_heavy_slash' })] }));
    expect(html).toContain('Corte Pesado');
    // O rótulo é `IMG_CARD_PHYS_01_HEAVY_SLASH` com `<wbr>` após cada `_`,
    // então o teste mira nos trechos que só existem nele.
    expect(html).not.toContain('HEAVY_SLASH');
    expect(html).not.toContain('PHYS_01');
  });

  it('carta de defesa do jogador acende o brilho da barreira no herói', () => {
    const html = arena(replay({ frames: [frame({ card: 'basic_03_aura' })] }));
    expect(html).toContain('Aura Protetora');
    expect(html).toContain('shielded');
  });

  it('HP ≤ 30% marca a barra como baixa', () => {
    const html = arena(replay({ frames: [frame({ hp: [20, 50] })] }));
    expect(html).toContain('bar hp low');
  });
});
