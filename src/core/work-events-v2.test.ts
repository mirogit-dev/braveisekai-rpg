// Redesenho dos mini eventos de trabalho (0.6.18): postura, trava de HP,
// eventos com escolha na volta e sem repetição do mesmo evento ruim.
import { describe, it, expect } from 'vitest';
import { createCharacter } from './rules';
import { page, type UiState } from '../ui/views';
import {
  CYCLE_MS, HP_FLOOR_PCT, JOBS, POSTURES, TRADE_XP_PER_ITEM, adjustedBadEffect,
  eventChoices, finishWork, postureOdds, previewWork, progressWork, resolveWorkEvent,
  settleWork, startWork,
} from './work';
import type { Character } from './types';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
const ui = (pageName: string): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: 'all', deckFilter: 'livres',
});
/** Resolve todos os eventos pendentes até `now` (ousada/guardar). */
const decided = (c: Character, now: number) => {
  let n = c;
  for (let i = 0; i < 40; i++) {
    const r = previewWork(n, now);
    if (!r.pendingEvent) return n;
    n = resolveWorkEvent(n, r.pendingEvent.kind === 'bad' ? 'bold' : 'keep');
  }
  throw Error('eventos demais');
};
/** Início cujo primeiro ciclo tem evento ruim (minerios, sorte 0). */
const badFirstStart = (c0: Character) => {
  for (let i = 0; i < 5000; i++) {
    const s = 1_700_000_000_000 + i;
    const r = previewWork(startWork(c0, 'minerios', 120, s), s + CYCLE_MS);
    if (r.pendingEvent?.kind === 'bad') return s;
  }
  throw Error('sem semente');
};

describe('posturas (0.6.18)', () => {
  it('Cauteloso corta o ruim pela metade e o dano também; Ambicioso sobe os dois', () => {
    expect(postureOdds(0, 'cautious')).toEqual({ bad: 0.125, good: 0.024 });
    expect(postureOdds(0, 'balanced')).toEqual({ bad: 0.25, good: 0.03 });
    expect(postureOdds(0, 'ambitious')).toEqual({ bad: 0.375, good: 0.045 });
    expect(POSTURES.cautious.reward).toBe(0.9);
    expect(POSTURES.ambitious.reward).toBe(1.2);
    const sum = postureOdds(100, 'ambitious');
    expect(sum.bad + sum.good).toBeLessThan(0.6);
  });
  it('o dano do evento ruim segue a postura', () => {
    expect(adjustedBadEffect('agricultura', 'agricultura.bad.insolacao_no_campo', 'cautious')).toEqual({ hpPct: 2, mana: 5 });
    expect(adjustedBadEffect('agricultura', 'agricultura.bad.insolacao_no_campo', 'balanced')).toEqual({ hpPct: 5, mana: 10 });
    expect(adjustedBadEffect('agricultura', 'agricultura.bad.insolacao_no_campo', 'ambitious')).toEqual({ hpPct: 7, mana: 15 });
  });
  it('startWork guarda a postura e o padrão é Equilibrado', () => {
    expect(startWork(hero(), 'flores', 60, 1000, 'cautious').idle?.posture).toBe('cautious');
    expect(startWork(hero(), 'flores', 60, 1000).idle?.posture).toBe('balanced');
  });
  it('a tela de trabalho mostra as 3 posturas', () => {
    const html = page(hero(), ui('trabalhar'));
    expect(html).toContain('name="posture"');
    expect(html).toContain('value="cautious"');
    expect(html).toContain('value="ambitious"');
  });
});

describe('trava de HP (0.6.18)', () => {
  it('não começa com HP ≤ 30% do máximo', () => {
    expect(() => startWork({ ...hero(), hp: 360 }, 'flores', 60, 1000)).toThrow('HP abaixo de 30%');
    expect(startWork({ ...hero(), hp: 361 }, 'flores', 60, 1000).idle).toBeDefined();
  });
  it('o trabalho encerra quando um evento deixa o HP ≤ 30% — nunca chega a 1', () => {
    const c0 = { ...hero(), hp: 400, mana: 300, luck: 0 }; // 33% de 1200
    const s = badFirstStart(c0);
    const end = s + 24 * CYCLE_MS;
    const done = decided(startWork(c0, 'minerios', 360, s), end);
    const r = previewWork(done, end);
    expect(r.hpPaused).toBe(true);
    expect(r.done).toBe(true);
    expect(r.hp).toBeGreaterThanOrEqual((1200 * (HP_FLOOR_PCT - 7)) / 100);
    const finished = finishWork(done, end);
    expect(finished.hp).toBeGreaterThan(100);
    expect(finished.notices[0].key).toBe('work.hp_low');
  });
});

describe('eventos com escolha (0.6.18)', () => {
  it('o preview pára no evento sem contar o ciclo, e a decisão retoma do mesmo ponto', () => {
    const c0 = { ...hero(), mana: 200, luck: 0 };
    const s = badFirstStart(c0);
    const w = startWork(c0, 'minerios', 120, s);
    const r = previewWork(w, s + 2 * CYCLE_MS);
    expect(r.pendingEvent?.kind).toBe('bad');
    expect(r.cycles).toBe(0);
    expect(r.hp).toBe(c0.hp);
    const after = resolveWorkEvent(w, 'bold');
    expect(after.idle?.decisions).toEqual({ '1': 'bold' });
    const r2 = previewWork(after, s + 2 * CYCLE_MS);
    expect(r2.cycles).toBeGreaterThanOrEqual(1);
    expect(r2.events).toHaveLength(1);
    expect(r2.hp).toBeLessThan(c0.hp);
  });
  it('sem decisão o trabalho não encerra sozinho', () => {
    const c0 = { ...hero(), mana: 200, luck: 0 };
    const s = badFirstStart(c0);
    const w = startWork(c0, 'minerios', 120, s);
    expect(settleWork(w, s + 8 * CYCLE_MS)).toBe(w);
    expect(() => resolveWorkEvent(hero(), 'bold')).toThrow('aguardando decisão');
  });
  it('a tela mostra o cartão do evento com as duas escolhas', () => {
    const c0 = { ...hero(), mana: 200, luck: 0 };
    const s = badFirstStart(c0);
    const w = progressWork(startWork(c0, 'minerios', 120, s), s + CYCLE_MS + 1000);
    const html = page(w, ui('trabalhar'));
    expect(html).toContain('data-choice="safe"');
    expect(html).toContain('data-choice="bold"');
    expect(eventChoices(w)?.kind).toBe('bad');
  });
  it('evento bom: guardar dá os itens extra, trocar dá XP no lugar', () => {
    const c0 = { ...hero(), goddessBonus: 'wealth' as const, mana: 200, luck: 100 };
    let s = 0;
    for (let i = 0; i < 5000; i++) {
      const t0 = 1_700_000_000_000 + i;
      const r = previewWork(startWork(c0, 'minerios', 120, t0), t0 + CYCLE_MS);
      if (r.pendingEvent?.kind === 'good') { s = t0; break; }
    }
    expect(s).not.toBe(0);
    const keep = previewWork(resolveWorkEvent(startWork(c0, 'minerios', 120, s), 'keep'), s + CYCLE_MS);
    const trade = previewWork(resolveWorkEvent(startWork(c0, 'minerios', 120, s), 'trade'), s + CYCLE_MS);
    expect(keep.items).toBe(trade.items + JOBS.minerios.good.extra);
    expect(trade.xp).toBe(keep.xp + JOBS.minerios.good.extra * TRADE_XP_PER_ITEM);
  });
  it('o mesmo evento ruim não sai em ciclos consecutivos', () => {
    const c0 = { ...hero(), mana: 500, luck: 0 };
    let badRuns = 0;
    for (let i = 0; i < 200; i++) {
      const s = 1_700_000_000_000 + i * 977;
      // Registo do evento de cada ciclo, resolvendo um a um.
      const perCycle: (string | undefined)[] = [];
      let n = startWork(c0, 'minerios', 360, s);
      for (let k = 1; k <= 24; k++) {
        const r = previewWork(n, s + k * CYCLE_MS);
        if (r.pendingEvent) {
          perCycle.push(r.pendingEvent.eventId);
          n = resolveWorkEvent(n, r.pendingEvent.kind === 'bad' ? 'bold' : 'keep');
        } else perCycle.push(undefined);
        if (r.hpPaused || r.exhausted) break;
      }
      const bads = perCycle.filter((id) => id?.includes('.bad.'));
      if (bads.length >= 2) badRuns++;
      for (let j = 1; j < perCycle.length; j++) {
        if (perCycle[j] && perCycle[j]?.includes('.bad.')) expect(perCycle[j]).not.toBe(perCycle[j - 1]);
      }
    }
    expect(badRuns).toBeGreaterThan(0);
  });
  it('o herói do Pablo não fica mais a 1 de HP: 3 Insolações não zeram o HP', () => {
    // Mirolune: Nv 3, HP máx 1.195, Agricultura em Verena. Mesmo com 3 eventos
    // ruins decididos como ousada, o trabalho pausa no piso de 30%.
    const c0 = { ...hero(), hp: 1195, maxHp: 1195, mana: 710, maxMana: 710, luck: 0 };
    const w = decided(startWork(c0, 'agricultura', 360, 1_700_000_000_000), 1_700_000_000_000 + 24 * CYCLE_MS);
    const r = previewWork(w, 1_700_000_000_000 + 24 * CYCLE_MS);
    expect(r.hp).toBeGreaterThan(1195 * 0.2);
  });
});
