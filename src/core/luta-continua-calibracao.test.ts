// Luta contínua, Lote 4 (GDD 0.6.30): calibração por simulação.
//
// Mede taxa de vitória por faixa de nível, lutas até parar, ouro/XP por
// hora real e a economia do Clone — sempre com o "herói típico" definido
// abaixo (classe Física, pontos livres divididos 60/25/15 entre Poder,
// Resistência e Sorte, deck no molde do deck procedural do monstro,
// postura Equilibrado, sem Waifu, bênção Trabalhadora — neutra contra
// monstros comuns — e sem efeitos ativos). O herói carrega 500 de ouro:
// a penalidade da derrota é 10% do ouro carregado, então o ouro inicial
// faz parte da calibração do ouro líquido.
//
// As margens são largas de propósito: o que estes testes travam são as
// faixas calibradas e as invariantes estruturais (teto de 4 lutas/hora,
// teto de ouro/XP por luta, ordenação entre faixas, payback do Clone) —
// não um número exato, que depende dos sorteios e do deck do jogador.
// Cada cenário roda 24 sequências de 6 h (uma por semente, via o
// `startedAt` — o mesmo caminho do `previewFight` real).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCharacter, getCardsForClass, maxHpFor, maxManaFor } from './rules';
import { goldReward, xpReward } from './combat';
import { findMonsterById } from './monsters';
import { previewFight, startContinuousFight, type FightPreview } from './fightIdle';
import { CLONE_COSTS } from './clone';
import { previewWork, startWork, TIERS, seeded } from './work';
import { parseEffect } from './effects';
import { setLanguage } from './i18n';

const T0 = 1_700_000_000_000;
const SEEDS = 24;

/** Deck típico da faixa, no mesmo molde do deck procedural do monstro
 * (`buildMonster`): 2/3 ataques entre os 6 melhores por nível, 1/3
 * utilidades entre as 6 melhores por nível — sem Fumaça de Fuga (a
 * sequência não tem fuga). O deck é fixo por faixa (semente 7): o que
 * varia entre as sequências é a semente da luta, não o deck. */
const typicalDeck = (level: number): string[] => {
  const pool = getCardsForClass('physical').filter((c) => c.level <= level);
  const attacks = pool.filter((c) => parseEffect(c).damage).sort((a, b) => b.level - a.level);
  const others = pool.filter((c) => !parseEffect(c).damage && c.id !== 'basic_15_smoke_bomb').sort((a, b) => b.level - a.level);
  const rng = seeded(7);
  const pick = (arr: typeof attacks) => arr[Math.floor(rng() * Math.min(arr.length, 6))].id;
  return Array.from({ length: 20 }, (_, i) => (i % 3 === 2 ? pick(others) : pick(attacks)));
};

/** Herói típico da faixa: HP/Mana no máximo do nível, pontos livres
 * (10 + nível) divididos 60/25/15, deck típico, 500 de ouro e XP zerado. */
const typicalHero = (level: number) => {
  const points = 10 + level;
  const h = createCharacter({ name: 'Calibração', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  return {
    ...h, level, xp: 0,
    hp: maxHpFor('physical', level), maxHp: maxHpFor('physical', level),
    mana: maxManaFor('physical', level), maxMana: maxManaFor('physical', level),
    power: Math.min(100, Math.round(points * 0.6)),
    resistance: Math.min(100, Math.round(points * 0.25)),
    luck: Math.min(100, Math.round(points * 0.15)),
    freeAttributePoints: 0, deck: typicalDeck(level), gold: 500,
  };
};

/** Uma sequência de 6 h contra o monstro, com a semente `seed`. */
const runSequence = (level: number, monster: string, seed: number): FightPreview => {
  const f = startContinuousFight(typicalHero(level), monster, 360, T0 + seed * 1000);
  return previewFight(f, T0 + seed * 1000 + 6 * 3600_000);
};

const summarize = (runs: FightPreview[]) => {
  const n = runs.length;
  const fights = runs.reduce((a, r) => a + r.fights, 0) / n;
  const wins = runs.reduce((a, r) => a + r.wins, 0) / n;
  const totalFights = runs.reduce((a, r) => a + r.fights, 0);
  const winRate = runs.reduce((a, r) => a + r.wins, 0) / Math.max(1, totalFights);
  const gold = runs.reduce((a, r) => a + r.gold, 0) / n;
  const xp = runs.reduce((a, r) => a + r.xp, 0) / n;
  const stops = { completed: 0, exhausted: 0, defeated: 0 };
  for (const r of runs) if (r.stopReason !== 'running') stops[r.stopReason]++;
  return { fights, wins, winRate, gold, xp, stops };
};

/** Faixas calibradas: herói contra monstro 10 níveis abaixo, do mesmo
 * nível e 10 níveis acima (o monstro comum mais próximo em cada caso). */
const BANDS = [
  { level: 10, below: 'slime_azul', same: 'lobo_cinzento', above: 'javali_blindado' },
  { level: 30, below: 'treant_jovem', same: 'gargula_de_pedra', above: 'lobo_invernal' },
  { level: 50, below: 'elemental_de_gelo', same: 'harpia_tempestuosa', above: 'grifo_real' },
  { level: 70, below: 'golem_de_mitril', same: 'wyvern_glacial', above: 'cavaleiro_do_abismo' },
  { level: 90, below: 'golem_de_obsidiana', same: 'dragao_vermelho_jovem', above: 'general_demonio' },
];

beforeEach(() => {
  setLanguage('pt-BR');
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); setLanguage('pt-BR'); });

describe('calibração: taxa de vitória e lutas até parar por faixa', () => {
  for (const band of BANDS) {
    it(`Nv ${band.level}: 10 abaixo vence mais e dura mais que o mesmo nível, que dura mais que 10 acima`, () => {
      const below = summarize(Array.from({ length: SEEDS }, (_, s) => runSequence(band.level, band.below, s)));
      const same = summarize(Array.from({ length: SEEDS }, (_, s) => runSequence(band.level, band.same, s)));
      const above = summarize(Array.from({ length: SEEDS }, (_, s) => runSequence(band.level, band.above, s)));
      // Ordenação entre faixas (com tolerância para o ruído das 24 sementes).
      expect(below.fights).toBeGreaterThanOrEqual(same.fights - 0.5);
      expect(same.fights).toBeGreaterThanOrEqual(above.fights - 0.5);
      expect(below.winRate).toBeGreaterThanOrEqual(same.winRate - 0.1);
      expect(same.winRate).toBeGreaterThanOrEqual(above.winRate - 0.1);
      // Faixas calibradas (estimativa analítica no GDD §Batalhas, Lote 4):
      // 10 abaixo dura ~4–5 lutas e quase sempre vence; mesmo nível dura
      // ~2–3 lutas; 10 acima dura ~1–2 lutas e vence cerca de metade.
      expect(below.winRate).toBeGreaterThanOrEqual(0.5);
      expect(below.fights).toBeGreaterThanOrEqual(2);
      expect(same.winRate).toBeGreaterThanOrEqual(0.3);
      expect(same.fights).toBeGreaterThanOrEqual(1.2);
      expect(above.winRate).toBeLessThanOrEqual(0.95);
      expect(above.fights).toBeLessThanOrEqual(10);
      // Nenhuma sequência do mesmo nível chega às 24 lutas a partir do
      // Nv 50: o HP/Mana não permite (sem level-up no meio, ~2% do nível
      // por vitória, e sem recuperação entre lutas).
      if (band.level >= 50) expect(same.stops.completed).toBe(0);
    });

    it(`Nv ${band.level}: invariantes estruturais em todas as sequências`, () => {
      for (const monster of [band.below, band.same, band.above]) {
        const { monster: m } = findMonsterById(monster);
        for (let s = 0; s < SEEDS; s++) {
          const r = runSequence(band.level, monster, s);
          expect(r.fights).toBeGreaterThanOrEqual(1);
          expect(r.fights).toBeLessThanOrEqual(24);
          expect(r.fled).toBe(0);
          expect(r.stopReason).not.toBe('running');
          expect(r.gold).toBeLessThanOrEqual(r.wins * goldReward(m));
          expect(r.xp).toBeLessThanOrEqual(r.wins * xpReward(m));
          if (r.stopReason === 'defeated') expect(r.losses).toBe(1);
        }
      }
    });
  }

  it('ordenação agregada (5 faixas): abaixo > mesmo nível > acima, em lutas e em vitórias', () => {
    const agg = (key: 'below' | 'same' | 'above') => {
      const runs = BANDS.flatMap((b) => Array.from({ length: SEEDS }, (_, s) => runSequence(b.level, b[key], s)));
      return summarize(runs);
    };
    const below = agg('below'), same = agg('same'), above = agg('above');
    expect(below.fights).toBeGreaterThan(same.fights);
    expect(same.fights).toBeGreaterThan(above.fights);
    expect(below.winRate).toBeGreaterThan(same.winRate);
    expect(same.winRate).toBeGreaterThan(above.winRate);
  });
});

describe('calibração: ouro/XP por hora real', () => {
  it('a luta contínua faz no máximo 4 lutas por hora real (cadência do ciclo de 15 min)', () => {
    const h = typicalHero(30);
    const f = startContinuousFight(h, 'gargula_de_pedra', 360, T0);
    expect(previewFight(f, T0 + 3600_000).fights).toBeLessThanOrEqual(4);
    expect(previewFight(f, T0 + 3 * 3600_000).fights).toBeLessThanOrEqual(12);
    expect(previewFight(f, T0 + 6 * 3600_000).fights).toBeLessThanOrEqual(24);
  });

  it('ouro/XP por hora ativa nunca passam do teto da fórmula (4 lutas/hora × recompensa)', () => {
    for (const band of BANDS) {
      const { monster: m } = findMonsterById(band.same);
      const runs = Array.from({ length: SEEDS }, (_, s) => runSequence(band.level, band.same, s));
      for (const r of runs) {
        const hours = r.fights / 4;
        expect(r.gold / hours).toBeLessThanOrEqual(4 * goldReward(m));
        expect(r.xp / hours).toBeLessThanOrEqual(4 * xpReward(m));
      }
      // Ouro líquido da janela de 6 h: no pior caso, derrota na 1ª luta
      // com 500 de ouro (−50); no melhor, 24 vitórias sem derrota.
      const s = summarize(runs);
      expect(s.gold).toBeGreaterThanOrEqual(-50);
      expect(s.gold).toBeLessThanOrEqual(24 * goldReward(m));
      expect(s.xp).toBeGreaterThanOrEqual(0);
      expect(s.xp).toBeLessThanOrEqual(24 * xpReward(m));
    }
  });
});

describe('calibração: economia do Clone', () => {
  /** Renda do trabalho em 6 h (24 ciclos, postura Equilibrado, sem
   * eventos nem bônus): itens médios × valor + XP por ciclo. */
  const workIncome6h = (city: 'Verena' | 'Kaelis' | 'Zarik') => {
    const t = TIERS[city];
    const items = 24 * ((t.items[0] + t.items[1]) / 2);
    return { gold: items * t.value, xp: 24 * t.xp, items };
  };

  it('renda analítica do trabalho em 6 h por cidade (fórmula dos TIERS)', () => {
    expect(workIncome6h('Verena')).toEqual({ gold: 180, xp: 360, items: 36 });
    expect(workIncome6h('Kaelis')).toEqual({ gold: 960, xp: 1080, items: 60 });
    expect(workIncome6h('Zarik')).toEqual({ gold: 3780, xp: 2640, items: 84 });
  });

  it('o previewWork medido (6 sementes, decisões seguras) fica perto da fórmula', () => {
    for (const city of ['Verena', 'Kaelis', 'Zarik'] as const) {
      const expected = workIncome6h(city);
      let items = 0, xp = 0;
      for (let s = 0; s < 6; s++) {
        let c = startWork({ ...typicalHero(0), city, hp: 1200, maxHp: 1200, mana: 300, maxMana: 300, luck: 0 }, 'flores', 360, T0 + s * 1000);
        for (let guard = 0; guard < 30; guard++) {
          const r = previewWork(c, T0 + s * 1000 + 6 * 3600_000);
          if (!r.pendingEvent) { items += r.items; xp += r.xp; break; }
          c = { ...c, idle: { ...c.idle!, decisions: { ...(c.idle!.decisions ?? {}), [r.pendingEvent.cycle]: r.pendingEvent.kind === 'bad' ? 'safe' : 'keep' } } };
        }
      }
      // Decisões seguras custam o XP dos ciclos com evento ruim; os itens
      // ficam perto da fórmula (eventos bons somam). Margem de ±40%.
      expect(items / 6).toBeGreaterThanOrEqual(expected.items * 0.6);
      expect(items / 6).toBeLessThanOrEqual(expected.items * 1.4);
      expect(xp / 6).toBeGreaterThanOrEqual(expected.xp * 0.6);
      expect(xp / 6).toBeLessThanOrEqual(expected.xp * 1.4);
    }
  });

  it('o Clone se paga em ouro em ~metade da vida dele (payback ≈ 3 h, não 6–12 h)', () => {
    for (const city of ['Verena', 'Kaelis', 'Zarik'] as const) {
      const cost = CLONE_COSTS[city];
      const materialsValue = cost.needs.reduce((a, [, qty]) => a + qty * TIERS[city].value, 0);
      const total = cost.fee + materialsValue;
      const hourly = workIncome6h(city).gold / 6;
      const payback = total / hourly;
      // Alvo calibrado: o clone se paga em ~3 h (metade das 6 h de vida);
      // com a tabela antiga (300/1200/3000) o payback era 11,7 h / 8,5 h /
      // 5,5 h — em Verena e Kaelis ele nunca se pagava em ouro.
      expect(payback).toBeGreaterThanOrEqual(1);
      expect(payback).toBeLessThanOrEqual(4);
      // O custo total é menor que a renda em ouro de 6 h da segunda fila.
      expect(total).toBeLessThan(workIncome6h(city).gold);
    }
  });
});
