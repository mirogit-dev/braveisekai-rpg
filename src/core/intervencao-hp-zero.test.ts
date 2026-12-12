// Correção do teste ao vivo do Pablo (12/12/2026, GDD 0.6.45): a
// batalha travava quando o HP do adversário zerava durante a
// intervenção da Waifu — Mercenário Rival em 0/902 com o destaque
// "INTERVENÇÃO!" da Mina preso sobre a tela de vitória. Causa: quando a
// intervenção mata, o quadro dela é o último da luta; o resultado e o
// destaque renderizavam juntos, a reprodução já tinha parado e a guarda
// de clique da 0.6.44 (toques na arena ignorados durante o destaque)
// bloqueava até o botão Continuar. Correção: a reprodução ganha um
// passo extra só quando o último quadro é o da Waifu — o destaque fica o
// tempo normal (2×) e o passo seguinte mostra o resultado, sem
// destaque. Vale para qualquer desfecho (vitória, derrota, empate).
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID } from './rules';
import { makeFighter, simulate, type Frame, type Fighter } from './combat';
import { setLanguage } from './i18n';
import { arena, type Replay } from '../ui/views';

const main = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
const start: Replay['start'] = [
  { name: 'Mirolune', maxHp: 1390, maxMana: 920, hp: 1390, mana: 920 },
  { name: 'Mercenário Rival', maxHp: 902, maxMana: 1020, hp: 902, mana: 1020 },
];
const frame = (over: Partial<Frame> = {}): Frame => ({
  turn: 3, side: 'player', text: 'T3 Mirolune: jogada.', hp: [708, 57], mana: [616, 925], ...over,
});
const waifuKill = frame({ waifu: 'mina', hp: [708, 0], text: 'T3 Mirolune: Mina causa 57 de dano.' });
const replay = (over: Partial<Replay> = {}): Replay => ({
  monster: 'slime_azul', avatar: 'avatar_01', waifu: 'mina', summary: ['+10 XP.'],
  outcome: 'victory', frames: [frame(), waifuKill], start, step: 2, ...over,
});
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

describe('intervenção que zera o HP do oponente não trava a batalha', () => {
  it('no último quadro (intervenção) o destaque aparece e o resultado ainda não', () => {
    const html = arena(replay({ step: 2 }));
    expect(html).toContain('waifu-spotlight');
    expect(html).not.toContain('class="result');
  });

  it('no passo seguinte o resultado entra sem destaque e o Continuar volta a ser clicável', () => {
    const html = arena(replay({ step: 3 }));
    expect(html).not.toContain('waifu-spotlight');
    expect(html).toContain('class="result victory"');
    expect(html).toContain('Voltar a Caçar');
    expect(html).toContain('0 / 902');
  });

  it('simetria: quadro final da Waifu em derrota/empate também fecha sem destaque', () => {
    for (const outcome of ['defeat', 'draw'] as const) {
      const html = arena(replay({ outcome, step: 3 }));
      expect(html).not.toContain('waifu-spotlight');
      expect(html).toContain(`class="result ${outcome}"`);
    }
  });

  it('sem intervenção no fim, o resultado continua entrando no último quadro', () => {
    const html = arena(replay({ frames: [frame({ hp: [708, 0] })], step: 1 }));
    expect(html).not.toContain('waifu-spotlight');
    expect(html).toContain('class="result victory"');
  });

  it('a reprodução avança o passo extra do destaque final (main.ts)', () => {
    expect(main).toContain("const total = r ? r.frames.length + (r.frames[r.frames.length - 1]?.waifu ? 1 : 0) : 0;");
    expect(main).toContain('if (!r || r.step >= total) return;');
    // Movimento reduzido entra direto no resultado, sem esperar o destaque.
    expect(main).toContain('step: still ? r.frames.length + 1 : 0');
  });

  it('simulate: a Mina pode dar o golpe final e o quadro dela fecha a luta', () => {
    const aura = CARD_BY_ID.get('basic_03_aura')!;
    const strike = CARD_BY_ID.get('basic_01_strike')!;
    const player: Fighter = makeFighter({
      name: 'Mirolune', hp: 1390, maxHp: 1390, mana: 920, maxMana: 920,
      power: 5, resistance: 5, luck: 5, deck: Array(20).fill(aura),
      waifu: { id: 'mina', affinity: 10000, level: 50 },
    });
    const enemy: Fighter = makeFighter({
      name: 'Mercenário Rival', hp: 57, maxHp: 902, mana: 1020, maxMana: 1020,
      power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike),
    });
    const r = simulate(player, enemy, () => 0.5);
    expect(r.outcome).toBe('victory');
    const last = r.frames[r.frames.length - 1];
    expect(last.waifu).toBe('mina');
    expect(last.hp[1]).toBe(0);
  });
});
