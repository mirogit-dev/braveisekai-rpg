/** Trabalho Idle (GDD 0.2): ciclos de 15 min por horário real, até 6 h, com mini-eventos de Sorte. */
import type { Character, City, Profession } from './types';
import { addItem, addXp, countStats, notice } from './rules';
import { eventName } from './data-names';
import { t } from './i18n';

export const CYCLE_MS = 15 * 60_000;
export const TIERS: Record<City, { mana: number; items: [number, number]; xp: number; value: number }> = {
  Verena: { mana: 2, items: [1, 2], xp: 15, value: 5 },
  Kaelis: { mana: 5, items: [2, 3], xp: 45, value: 16 },
  Zarik: { mana: 10, items: [3, 4], xp: 110, value: 45 },
};
/** Profissão e eventos por ID estável (Fase 4, lote 1): a chave é o slug do
 * nome em PT; `items` guarda IDs de item; eventos guardam o ID completo
 * (`<profissao>.bad.<slug>` / `<profissao>.good.<slug>`). */
type Bad = { id: string; hpPct: number; mana: number };
export const JOBS: Record<Profession, { items: Record<City, string>; bad: Bad[]; good: { id: string; extra: number } }> = {
  flores: { items: { Verena: 'flor_de_orvalho', Kaelis: 'lotus_glacial', Zarik: 'orquidea_de_sangue' }, bad: [{ id: 'flores.bad.espinho_venenoso', hpPct: 4, mana: 5 }, { id: 'flores.bad.polen_sonifero', hpPct: 0, mana: 12 }], good: { id: 'flores.good.broto_raro', extra: 2 } },
  minerios: { items: { Verena: 'minerio_de_cobre', Kaelis: 'minerio_de_mitril', Zarik: 'minerio_de_orichalcum' }, bad: [{ id: 'minerios.bad.desmoronamento_leve', hpPct: 7, mana: 8 }, { id: 'minerios.bad.picareta_presa', hpPct: 0, mana: 15 }], good: { id: 'minerios.good.veio_puro', extra: 2 } },
  agricultura: { items: { Verena: 'trigo_dourado', Kaelis: 'raiz_das_neves', Zarik: 'fruto_abissal' }, bad: [{ id: 'agricultura.bad.insolacao_no_campo', hpPct: 5, mana: 10 }, { id: 'agricultura.bad.ferramenta_quebrada', hpPct: 0, mana: 8 }], good: { id: 'agricultura.good.colheita_farta', extra: 3 } },
  lenhador: { items: { Verena: 'madeira_de_carvalho', Kaelis: 'pinho_prateado', Zarik: 'ebano_vulcanico' }, bad: [{ id: 'lenhador.bad.galho_cadente', hpPct: 6, mana: 6 }, { id: 'lenhador.bad.farpas_profundas', hpPct: 4, mana: 0 }], good: { id: 'lenhador.good.tronco_nobre', extra: 2 } },
  algodao: { items: { Verena: 'algodao_macio', Kaelis: 'la_flor_termica', Zarik: 'seda_ignifuga' }, bad: [{ id: 'algodao.bad.picada_de_insetos', hpPct: 3, mana: 6 }, { id: 'algodao.bad.alergia_a_fibra', hpPct: 0, mana: 10 }], good: { id: 'algodao.good.fardo_intacto', extra: 2 } },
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
  const buffs = c.activeEffects.filter((e) => e.endsAt > now).map((e) => ({ effectId: e.effectId, stat: e.stat, value: e.value, from: now, to: e.endsAt }));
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
  const bonusAt = (stat: 'XP' | 'luck', at: number) => buffs.filter((b) => b.stat === stat && b.from <= at && at < b.to).reduce((a, b) => a + b.value, 0);
  // HP e Mana de partida ficam guardados no trabalho, pois c.hp e c.mana passam a refletir cada ciclo na hora.
  let mana = idle.baseMana ?? c.mana, hp = idle.baseHp ?? c.hp, items = 0, cycles = 0, exhausted = false, xp = 0;
  const events: string[] = [];
  while (cycles < elapsed && !exhausted) {
    const at = idle.startedAt + cycles * CYCLE_MS;
    const odds = eventOdds(Math.min(100, (idle.luck ?? c.luck) + bonusAt('luck', at)));
    cycles++;
    xp += tier.xp * (1 + bonusAt('XP', at) / 100);
    items += tier.items[0] + Math.floor(rng() * (tier.items[1] - tier.items[0] + 1));
    mana -= tier.mana;
    const roll = rng();
    if (roll < odds.bad) {
      const ev = job.bad[Math.floor(rng() * job.bad.length)];
      mana -= ev.mana;
      hp = Math.max(1, hp - Math.floor((c.maxHp * ev.hpPct) / 100));
      events.push(ev.id);
    } else if (roll < odds.bad + odds.good) {
      items += job.good.extra;
      events.push(job.good.id);
    }
    if (mana <= 0) { mana = 0; exhausted = true; }
  }
  const bonus = c.goddessBonus === 'worker' ? Math.ceil(items * 0.15) : 0;
  return { cycles, total, items: items + bonus, bonus, mana, hp, events, exhausted, done: exhausted || elapsed >= total, item: job.items[idle.city], value: tier.value, xp: Math.floor(xp + 1e-9) };
}
/** Resumo de eventos por ID (o nome exibido vem de `data.event.<id>`). */
export const summarizeEvents = (events: string[]) =>
  [...new Set(events)].map((id) => `${events.filter((x) => x === id).length}x ${eventName(id)}`).join(', ') || t('core.work.no_events');

/**
 * Unidade de Mana no idioma ativo ("Mana" em PT/EN, "Maná" em ES).
 * Não há chave avulsa para a unidade: ela é extraída de
 * `core.combat.mana_note` ("+{amount} Mana" / "+{amount} Maná"), a chave
 * que já carrega a unidade traduzida (a grafia "Maná" em ES vem da Fase 3).
 */
export const manaUnit = () => {
  const unit = t('core.combat.mana_note', { amount: 0 }).replace(/^\+0\s*/, '');
  return unit === 'Mana' || unit === 'Maná' ? unit : 'Mana';
};

/** Texto de um mini evento com o efeito que ele teve ("Desmoronamento Leve: -7% HP, -8 Mana"). */
export function eventLine(profession: Profession, eventId: string) {
  const job = JOBS[profession];
  const bad = job.bad.find((x) => x.id === eventId);
  if (bad) {
    const effects = [bad.hpPct && `-${bad.hpPct}% HP`, bad.mana && `-${bad.mana} ${manaUnit()}`].filter(Boolean).join(', ');
    return t('core.work.event_bad', { name: eventName(eventId), effects });
  }
  return t('core.work.event_good', { name: eventName(eventId), extra: job.good.extra });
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
  for (const id of fresh) {
    const bad = JOBS[idle.profession].bad.some((x) => x.id === id);
    // O parâmetro guarda o ID do evento (plano § 3.5): a linha com os
    // efeitos só é resolvida na renderização (`resolveParams`).
    n = notice(n, 'work.event', 'work', bad ? 2 : 1, { profession: idle.profession, event: id });
  }
  return n;
}

export function finishWork(c: Character, now = Date.now()): Character {
  const r = previewWork(c, now);
  const { profession } = c.idle!;
  const spent = (c.idle!.baseMana ?? c.mana) - r.mana;
  const lostHp = (c.idle!.baseHp ?? c.hp) - r.hp;
  let n: Character = countStats({ ...c, idle: undefined, mana: r.mana, hp: r.hp }, { workCycles: r.cycles, itemsGathered: r.items });
  if (r.items) n = addItem(n, r.item, 'coletaveis', r.items, r.value);
  if (r.xp) n = addXp(n, r.xp).character;
  const hurt = r.hp < n.maxHp * 0.3 && lostHp > 0;
  const key = r.exhausted ? 'work.exhausted' : r.cycles < r.total ? 'work.stopped' : 'work.completed';
  // `events` guarda a lista de IDs (plano § 3.5): o resumo só é montado
  // na renderização (`resolveParams`), no idioma ativo.
  return notice(n, key, 'work', r.exhausted || hurt ? 3 : 2, { profession, item: r.item, amount: r.items, bonus: r.bonus, xp: r.xp, mana: spent, hp: lostHp, events: r.events.join(',') }, n.hp < n.maxHp * 0.5 ? 'cidade' : 'inventario');
}
/** Encerra sozinho quando o prazo acaba ou a Mana zera. */
export const settleWork = (c: Character, now = Date.now()) => (c.idle && previewWork(c, now).done ? finishWork(c, now) : c);
