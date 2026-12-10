// Ajustes da batalha (GDD 0.6.27): barreira no `Frame` (valor visível e
// efeito de quebra), crítico com efeito próprio, Waifu como carta jogada,
// chip sem confusão (passiva separada do estado da intervenção) e tela só
// do log. Só apresentação — nenhum número de combate muda.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID } from './rules';
import { makeFighter, simulate, type Frame, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { arena, type Replay } from '../ui/views';

const strike = CARD_BY_ID.get('basic_01_strike')!;
const aura = CARD_BY_ID.get('basic_03_aura')!;
// Faísca Arcana: 75 + (Poder × 10) de dano *mágico* — a barreira da Aura
// só absorve dano mágico, então a quebra precisa de um ataque mágico
// (um Golpe Básico físico atravessaria a barreira sem tocá-la).
const spark = CARD_BY_ID.get('mage_01_spark')!;
const start: Replay['start'] = [
  { name: 'Teste', maxHp: 100, maxMana: 100, hp: 100, mana: 100 },
  { name: 'Slime Azul', maxHp: 60, maxMana: 60, hp: 60, mana: 60 },
];
const frame = (over: Partial<Frame> = {}): Frame => ({
  turn: 1, side: 'player', text: 'T1 Teste: Golpe Básico — 10 de dano.', hp: [90, 50], mana: [90, 50], ...over,
});
const replay = (over: Partial<Replay> = {}): Replay => ({
  monster: 'slime_azul', avatar: 'avatar_01', summary: [], outcome: 'victory',
  frames: [frame()], start, step: 1, ...over,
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

describe('barreira no Frame e na arena', () => {
  it('a Aura Protetora grava a barreira no Frame (60 + Resistência × 10)', () => {
    const r = simulate(
      fighterWith(undefined, 100, { resistance: 3, deck: Array(20).fill(aura) }),
      enemy(), () => 0.5,
    );
    const auraFrame = r.frames.find((f) => f.card === 'basic_03_aura');
    expect(auraFrame).toBeDefined();
    expect(auraFrame!.shield).toEqual([90, 0]);
    // Meio da luta (a Aura é o passo 1 de 2): no fim de luta a área de jogo
    // mostra o resultado, não a carta.
    const html = arena(replay({ frames: [auraFrame!, frame({ turn: 2, text: 'T2 Teste: jogada.' })], step: 1 }));
    expect(html).toContain('Aura Protetora');
    expect(html).toContain('shield-badge');
    expect(html).toContain('Barreira 90');
    expect(html).toContain('shielded');
  });

  it('sem carta de defesa, nenhum passo carrega barreira', () => {
    const r = simulate(fighterWith(undefined), enemy(), () => 0.5);
    expect(r.frames.every((f) => f.shield === undefined)).toBe(true);
  });

  it('a barreira quebrada marca o passo, entra no log e aparece na arena', () => {
    const r = simulate(
      fighterWith(undefined, 100, { resistance: 3, deck: Array(20).fill(aura) }),
      enemy(1000, { power: 50, deck: Array(20).fill(spark) }), () => 0.5,
    );
    const broke = r.frames.find((f) => f.shieldBroke);
    expect(broke).toBeDefined();
    expect(broke!.text).toContain('quebrou');
    expect(broke!.shield).toBeUndefined();
    const step = r.frames.indexOf(broke!) + 1;
    const html = arena(replay({ frames: r.frames, step }));
    expect(html).toContain('shield-broke');
    expect(html).toContain('Barreira quebrada!');
  });
});

describe('crítico com efeito próprio', () => {
  it('o acerto crítico marca o passo e a arena mostra CRÍTICO! em destaque', () => {
    const r = simulate(fighterWith(undefined, 100, { luck: 100 }), enemy(), () => 0.5);
    const critFrame = r.frames.find((f) => f.card === 'basic_01_strike');
    expect(critFrame).toBeDefined();
    expect(critFrame!.crit).toBe(true);
    // O `start` precisa casar com a luta simulada (inimigo com 1000 de HP),
    // senão o delta do passo fica positivo e o número não é de dano.
    const critStart: Replay['start'] = [
      { name: 'Teste', maxHp: 100, maxMana: 100, hp: 100, mana: 100 },
      { name: 'Inimigo', maxHp: 1000, maxMana: 100, hp: 1000, mana: 100 },
    ];
    const html = arena(replay({ frames: [critFrame!], step: 1, start: critStart }));
    expect(html).toContain('CRÍTICO!');
    expect(html).toContain('float neg crit');
    expect(html).toContain('crit-hit');
  });

  it('sem crítico, nenhum passo carrega a marca', () => {
    const r = simulate(fighterWith(undefined), enemy(), () => 0.5);
    expect(r.frames.every((f) => f.crit === undefined)).toBe(true);
  });
});

describe('chip sem confusão e Waifu como carta', () => {
  it('o chip separa a passiva (sempre ativa) do estado da intervenção', () => {
    const html = arena(replay({ waifu: 'mina' }));
    expect(html).toContain('waifu-chip');
    expect(html).toContain('Passiva');
    // Quadro do turno 1, Mina a cada 3 turnos: a próxima é no turno 3.
    expect(html).toContain('Intervenção em 2 turnos');
    expect(html).not.toContain('>Pronta<');
  });

  it('na intervenção a Waifu entra como carta jogada sobre o fundo escurecido', () => {
    const html = arena(replay({ waifu: 'mina', frames: [frame({ waifu: 'mina', text: 'T1 Teste: Mina — cura.' })] }));
    expect(html).toContain('waifu-spotlight');
    expect(html).toContain('waifu-card-play');
    expect(html).toContain('Intervenção!');
    expect(html).toContain('Mina');
    // Ela acabou de agir no turno 1: a próxima é no turno 4.
    expect(html).toContain('Intervenção em 3 turnos');
  });

  it('o chip mostra Pronta no turno do intervalo e a contagem nos outros', () => {
    // Mina no turno 3, antes de agir: pronta.
    expect(arena(replay({ waifu: 'mina', frames: [frame({ turn: 3, text: 'T3 Teste: jogada.' })] }))).toContain('Intervenção pronta');
    // Mina no turno 2: falta 1 turno.
    expect(arena(replay({ waifu: 'mina', frames: [frame({ turn: 2, text: 'T2 Teste: jogada.' })] }))).toContain('Intervenção em 1 turno');
    // Mina no turno 4, já agiu no 3 (o quadro com a marca já apareceu): falta 2.
    const acted = [frame({ turn: 3, waifu: 'mina', text: 'T3 Teste: Mina interveio.' }), frame({ turn: 4, text: 'T4 Teste: jogada.' })];
    expect(arena(replay({ waifu: 'mina', frames: acted, step: 2 }))).toContain('Intervenção em 2 turnos');
  });

  it('a Elowen não mostra Pronta no turno do intervalo com HP acima de 30%', () => {
    // Turno 6, HP 90/100: ela não age — a próxima é no turno 12.
    const high = arena(replay({ waifu: 'elowen', frames: [frame({ turn: 6, hp: [90, 50], text: 'T6 Teste: jogada.' })] }));
    expect(high).toContain('Intervenção em 6 turnos');
    expect(high).not.toContain('Intervenção pronta');
    // Turno 6, HP 20/100: ela age — pronta.
    const low = arena(replay({ waifu: 'elowen', frames: [frame({ turn: 6, hp: [20, 50], text: 'T6 Teste: jogada.' })] }));
    expect(low).toContain('Intervenção pronta');
  });
});

describe('tela só do log', () => {
  const twoTurns = [
    frame({ text: 'T1 Teste: Golpe Básico — 10 de dano.' }),
    frame({ turn: 2, text: 'T2 Teste: Golpe Básico — 12 de dano.' }),
  ];
  it('o botão Log abre o registro completo organizado por turno', () => {
    expect(arena(replay({ frames: twoTurns, step: 2 }))).toContain('data-replay="log"');
    const html = arena(replay({ frames: twoTurns, step: 2, log: true }));
    expect(html).toContain('battle-log');
    expect(html).toContain('Registro da luta');
    expect(html).toContain('Turno 1');
    expect(html).toContain('Turno 2');
    expect(html).toContain('T1 Teste: Golpe Básico — 10 de dano.');
    expect(html).toContain('T2 Teste: Golpe Básico — 12 de dano.');
    expect(html).toContain('Voltar à luta');
  });

  it('o registro completo marca crítico e barreira quebrada', () => {
    const frames = [
      frame({ text: 'T1 Teste: Golpe. (CRÍTICO)', crit: true }),
      frame({ turn: 1, text: 'T1 Teste: barreira quebrou.', shieldBroke: true }),
    ];
    const html = arena(replay({ frames, step: 2, log: true }));
    expect(html).toContain('crit-line');
    expect(html).toContain('break-line');
  });

  it('a reprodução não avança com o log aberto (o passo fica parado)', () => {
    // `playReplay` é de `main.ts` (sem DOM de teste aqui): o contrato é o
    // estado — `arena()` com `log: true` não mostra Fugir, só
    // o registro e o botão de voltar, então nenhum passo novo é exibido.
    const html = arena(replay({ frames: twoTurns, step: 2, log: true }));
    expect(html).not.toContain('data-replay="flee"');
    expect(html).not.toContain('data-replay="speed"');
  });
});
