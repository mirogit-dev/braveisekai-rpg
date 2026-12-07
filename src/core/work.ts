/** Trabalho Idle (GDD 0.2): ciclos de 15 min por horário real, até 6 h, com mini-eventos de Sorte. */
import type { Character, City, Profession } from './types';
import { addItem, addXp, countStats, notice } from './rules';
import { t } from './i18n';

export const CYCLE_MS = 15 * 60_000;
export const TIERS: Record<City, { mana: number; items: [number, number]; xp: number; value: number }> = {
  Verena: { mana: 2, items: [1, 2], xp: 15, value: 5 },
  Kaelis: { mana: 5, items: [2, 3], xp: 45, value: 16 },
  Zarik: { mana: 10, items: [3, 4], xp: 110, value: 45 },
};
type Bad = { name: string; hpPct: number; mana: number };
export const JOBS: Record<Profession, { items: Record<City, string>; bad: Bad[]; good: { name: string; extra: number } }> = {
  Flores: { items: { Verena: 'Flor-de-Orvalho', Kaelis: 'Lótus Glacial', Zarik: 'Orquídea de Sangue' }, bad: [{ name: 'Espinho Venenoso', hpPct: 4, mana: 5 }, { name: 'Pólen Sonífero', hpPct: 0, mana: 12 }], good: { name: 'Broto Raro', extra: 2 } },
  'Minérios': { items: { Verena: 'Minério de Cobre', Kaelis: 'Minério de Mitril', Zarik: 'Minério de Orichalcum' }, bad: [{ name: 'Desmoronamento Leve', hpPct: 7, mana: 8 }, { name: 'Picareta Presa', hpPct: 0, mana: 15 }], good: { name: 'Veio Puro', extra: 2 } },
  Agricultura: { items: { Verena: 'Trigo Dourado', Kaelis: 'Raiz-das-Neves', Zarik: 'Fruto Abissal' }, bad: [{ name: 'Insolação no Campo', hpPct: 5, mana: 10 }, { name: 'Ferramenta Quebrada', hpPct: 0, mana: 8 }], good: { name: 'Colheita Farta', extra: 3 } },
  Lenhador: { items: { Verena: 'Madeira de Carvalho', Kaelis: 'Pinho Prateado', Zarik: 'Ébano Vulcânico' }, bad: [{ name: 'Galho Cadente', hpPct: 6, mana: 6 }, { name: 'Farpas Profundas', hpPct: 4, mana: 0 }], good: { name: 'Tronco Nobre', extra: 2 } },
  'Algodão': { items: { Verena: 'Algodão Macio', Kaelis: 'Lã-Flor Térmica', Zarik: 'Seda Ignífuga' }, bad: [{ name: 'Picada de Insetos', hpPct: 3, mana: 6 }, { name: 'Alergia à Fibra', hpPct: 0, mana: 10 }], good: { name: 'Fardo Intacto', extra: 2 } },
};
export function eventOdds(luck: number) {
  return luck <= 20 ? { bad: 0.25, good: 0.03 } : luck <= 50 ? { bad: 0.16, good: 0.08 } : luck <= 80 ? { bad: 0.09, good: 0.14 } : { bad: 0.04, good: 0.22 };
}
/** Sorteio com semente: recarregar a página não permite "rolar de novo" o resultado. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function startWork(c: Character, profession: Profession, duration: number, now = Date.now()): Character {
  if (c.idle) throw Error(t('core.error.already_working'));
  if (c.mana < TIERS[c.city].mana) throw Error(t('core.error.work_mana'));
  const buffs = c.activeEffects.filter((e) => e.endsAt > now).map((e) => ({ name: e.name, stat: e.stat, value: e.value, from: now, to: e.endsAt }));
  return { ...c, idle: { profession, city: c.city, startedAt: now, duration: Math.min(360, duration), luck: c.luck, buffs, baseHp: c.hp, baseMana: c.mana, notified: 0 } };
}
export function previewWork(c: Character, now = Date.now()) {
  const idle = c.idle!;
  const tier = TIERS[idle.city];
  const job = JOBS[idle.profession];
  const total = Math.floor(idle.duration / 15);
  const elapsed = Math.min(total, Math.max(0, Math.floor((now - idle.startedAt) / CYCLE_MS)));
  const rng = seeded(idle.startedAt);
  // Trabalhos iniciados antes da 0.6.1 não têm a fotografia dos efeitos.
  const buffs = idle.buffs ?? c.activeEffects.map((e) => ({ ...e, from: 0, to: e.endsAt }));
  const bonusAt = (stat: 'XP' | 'Sorte', at: number) => buffs.filter((b) => b.stat === stat && b.from <= at && at < b.to).reduce((a, b) => a + b.value, 0);
  // HP e Mana de partida ficam guardados no trabalho, pois c.hp e c.mana passam a refletir cada ciclo na hora.
  let mana = idle.baseMana ?? c.mana, hp = idle.baseHp ?? c.hp, items = 0, cycles = 0, exhausted = false, xp = 0;
  const events: string[] = [];
  while (cycles < elapsed && !exhausted) {
    const at = idle.startedAt + cycles * CYCLE_MS;
    const odds = eventOdds(Math.min(100, (idle.luck ?? c.luck) + bonusAt('Sorte', at)));
    cycles++;
    xp += tier.xp * (1 + bonusAt('XP', at) / 100);
    items += tier.items[0] + Math.floor(rng() * (tier.items[1] - tier.items[0] + 1));
    mana -= tier.mana;
    const roll = rng();
    if (roll < odds.bad) {
      const ev = job.bad[Math.floor(rng() * job.bad.length)];
      mana -= ev.mana;
      hp = Math.max(1, hp - Math.floor((c.maxHp * ev.hpPct) / 100));
      events.push(ev.name);
    } else if (roll < odds.bad + odds.good) {
      items += job.good.extra;
      events.push(job.good.name);
    }
    if (mana <= 0) { mana = 0; exhausted = true; }
  }
  const bonus = c.goddessBonus === 'worker' ? Math.ceil(items * 0.15) : 0;
  return { cycles, total, items: items + bonus, bonus, mana, hp, events, exhausted, done: exhausted || elapsed >= total, item: job.items[idle.city], value: tier.value, xp: Math.floor(xp + 1e-9) };
}
export const summarizeEvents = (events: string[]) =>
  [...new Set(events)].map((n) => `${events.filter((x) => x === n).length}x ${n}`).join(', ') || t('core.work.no_events');

/** Texto de um mini evento com o efeito que ele teve ("Desmoronamento Leve: -7% HP, -8 Mana"). */
export function eventLine(profession: Profession, name: string) {
  const job = JOBS[profession];
  const bad = job.bad.find((x) => x.name === name);
  if (bad) {
    const effects = [bad.hpPct && `-${bad.hpPct}% HP`, bad.mana && `-${bad.mana} Mana`].filter(Boolean).join(', ');
    return t('core.work.event_bad', { name, effects });
  }
  return t('core.work.event_good', { name, extra: job.good.extra });
}

/**
 * Aplica na hora o que cada ciclo concluído já causou: HP e Mana do personagem acompanham o trabalho
 * e cada mini evento novo vira uma notificação com os detalhes. É idempotente (o resultado vem sempre da
 * mesma conta do relatório final) e devolve o próprio `c` quando nada mudou.
 */
export function progressWork(c: Character, now = Date.now()): Character {
  if (!c.idle) return c;
  const idle = { ...c.idle, baseHp: c.idle.baseHp ?? c.hp, baseMana: c.idle.baseMana ?? c.mana };
  const r = previewWork({ ...c, idle }, now);
  const seen = Math.min(idle.notified ?? 0, r.events.length);
  const fresh = r.events.slice(seen);
  if (!fresh.length && c.hp === r.hp && c.mana === r.mana && c.idle.baseHp !== undefined && c.idle.baseMana !== undefined && c.idle.notified === r.events.length) return c;
  let n: Character = { ...c, hp: r.hp, mana: r.mana, idle: { ...idle, notified: r.events.length } };
  for (const name of fresh) {
    const bad = JOBS[idle.profession].bad.some((x) => x.name === name);
    n = notice(n, 'work.event', 'Trabalho', bad ? 2 : 1, { profession: idle.profession, event: eventLine(idle.profession, name) });
  }
  return n;
}

export function finishWork(c: Character, now = Date.now()): Character {
  const r = previewWork(c, now);
  const { profession } = c.idle!;
  const spent = (c.idle!.baseMana ?? c.mana) - r.mana;
  const lostHp = (c.idle!.baseHp ?? c.hp) - r.hp;
  let n: Character = countStats({ ...c, idle: undefined, mana: r.mana, hp: r.hp }, { workCycles: r.cycles, itemsGathered: r.items });
  if (r.items) n = addItem(n, r.item, 'Coletáveis', r.items, r.value);
  if (r.xp) n = addXp(n, r.xp).character;
  const hurt = r.hp < n.maxHp * 0.3 && lostHp > 0;
  const key = r.exhausted ? 'work.exhausted' : r.cycles < r.total ? 'work.stopped' : 'work.completed';
  return notice(n, key, 'Trabalho', r.exhausted || hurt ? 3 : 2, { profession, item: r.item, amount: r.items, bonus: r.bonus, xp: r.xp, mana: spent, hp: lostHp, events: summarizeEvents(r.events) }, n.hp < n.maxHp * 0.5 ? 'cidade' : 'inventario');
}
/** Encerra sozinho quando o prazo acaba ou a Mana zera. */
export const settleWork = (c: Character, now = Date.now()) => (c.idle && previewWork(c, now).done ? finishWork(c, now) : c);
