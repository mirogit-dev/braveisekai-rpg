/** Trabalho Idle (GDD 0.2, revisão 0.6.18): ciclos de 15 min por horário real, até 6 h, com mini-eventos de Sorte.
 * Revisão 0.6.18 — redesenho dos mini eventos: postura ao iniciar (Cauteloso/Equilibrado/Ambicioso),
 * trava de HP (não começa com HP ≤ 30% do máx; o trabalho encerra quando um evento deixa o HP ≤ 30%),
 * eventos com escolha na volta (o trabalho pausa no evento até o jogador decidir) e sem repetição do
 * mesmo evento ruim em ciclos consecutivos. */
import type { Character, City, Profession, WorkChoice, WorkPendingEvent, WorkPosture } from './types';
import { addItem, addXp, countStats, notice } from './rules';
import { eventName } from './data-names';
import { t } from './i18n';

export const CYCLE_MS = 15 * 60_000;
/** Piso de HP do trabalho: abaixo disto não se começa nem se continua a trabalhar. */
export const HP_FLOOR_PCT = 30;
/** XP da troca do evento bom: cada item extra vira 5 XP em vez de item. */
export const TRADE_XP_PER_ITEM = 5;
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
/** Posturas (0.6.18): multiplicadores de chance de evento, de dano dos eventos ruins e de recompensa. */
export const POSTURES: Record<WorkPosture, { bad: number; good: number; damage: number; reward: number }> = {
  cautious: { bad: 0.5, good: 0.8, damage: 0.5, reward: 0.9 },
  balanced: { bad: 1, good: 1, damage: 1, reward: 1 },
  ambitious: { bad: 1.5, good: 1.5, damage: 1.5, reward: 1.2 },
};
export const isWorkPosture = (v: unknown): v is WorkPosture => v === 'cautious' || v === 'balanced' || v === 'ambitious';
export function eventOdds(luck: number) {
  return luck <= 20 ? { bad: 0.25, good: 0.03 } : luck <= 50 ? { bad: 0.16, good: 0.08 } : luck <= 80 ? { bad: 0.09, good: 0.14 } : { bad: 0.04, good: 0.22 };
}
/** Chances já com a postura; ruim + bom nunca passa de 0,59. */
export function postureOdds(luck: number, posture: WorkPosture = 'balanced') {
  const base = eventOdds(luck);
  const p = POSTURES[posture];
  let bad = base.bad * p.bad;
  let good = base.good * p.good;
  if (bad + good >= 0.6) { const s = 0.59 / (bad + good); bad *= s; good *= s; }
  return { bad, good };
}
/** Efeito de um evento ruim já com o multiplicador de dano da postura (valores inteiros, para baixo). */
export function adjustedBadEffect(profession: Profession, eventId: string, posture: WorkPosture = 'balanced') {
  const ev = JOBS[profession].bad.find((x) => x.id === eventId);
  if (!ev) return null;
  const d = POSTURES[posture].damage;
  return { hpPct: Math.floor(ev.hpPct * d), mana: Math.floor(ev.mana * d) };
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
export function startWork(c: Character, profession: Profession, duration: number, now = Date.now(), posture: WorkPosture = 'balanced'): Character {
  // Clone (Luta Contínua, Lote 2b): durante o preparo de 2 min o jogador
  // não pode iniciar trabalho nem luta contínua — o preparo ocupa o jogador.
  if (c.clonePreparing) throw Error(t('core.error.clone_preparing'));
  if (c.idle) throw Error(t('core.error.already_working'));
  // Com o Clone ativo, a segunda fila é o trabalho do clone: a luta do
  // herói já está rodando e o trabalho novo nasce como do clone.
  if (c.idleFight && !(c.clone && now < c.clone.expiresAt)) throw Error(t('core.error.already_fighting'));
  if (c.mana < TIERS[c.city].mana) throw Error(t('core.error.work_mana'));
  if (c.hp <= (c.maxHp * HP_FLOOR_PCT) / 100) throw Error(t('core.error.work_low_hp'));
  const buffs = c.activeEffects.filter((e) => e.endsAt > now).map((e) => ({ effectId: e.effectId, stat: e.stat, value: e.value, from: now, to: e.endsAt }));
  // Com o Clone ativo, a próxima fila de trabalho já nasce como do clone
  // (decisão C2) — com luta rodando ou não; sem clone, sem dono (o herói).
  return { ...c, idle: { profession, city: c.city, startedAt: now, duration: Math.min(360, duration), luck: c.luck, buffs, baseHp: c.hp, baseMana: c.mana, notified: 0, posture: isWorkPosture(posture) ? posture : 'balanced', decisions: {}, ...(c.clone && now < c.clone.expiresAt ? { owner: 'clone' as const } : {}) } };
}
export function previewWork(c: Character, now = Date.now()) {
  const idle = c.idle!;
  const tier = TIERS[idle.city];
  const job = JOBS[idle.profession];
  const posture = idle.posture ?? 'balanced';
  const post = POSTURES[posture];
  const total = Math.floor(idle.duration / 15);
  const elapsed = Math.min(total, Math.max(0, Math.floor((now - idle.startedAt) / CYCLE_MS)));
  const rng = seeded(idle.startedAt);
  // Trabalhos iniciados antes da 0.6.1 não têm a fotografia dos efeitos.
  const buffs = idle.buffs ?? c.activeEffects.map((e) => ({ ...e, from: 0, to: e.endsAt }));
  const bonusAt = (stat: 'XP' | 'luck', at: number) => buffs.filter((b) => b.stat === stat && b.from <= at && at < b.to).reduce((a, b) => a + b.value, 0);
  const decisions = idle.decisions ?? {};
  // HP e Mana de partida ficam guardados no trabalho, pois c.hp e c.mana passam a refletir cada ciclo na hora.
  let mana = idle.baseMana ?? c.mana, hp = idle.baseHp ?? c.hp, itemsFloat = 0, cycles = 0, exhausted = false, hpPaused = false, xp = 0;
  const events: string[] = [];
  let pendingEvent: WorkPendingEvent | null = null;
  let lastBadId: string | undefined;
  while (cycles < elapsed && !exhausted && !hpPaused && !pendingEvent) {
    const cycleNo = cycles + 1;
    const at = idle.startedAt + cycles * CYCLE_MS;
    const odds = postureOdds(Math.min(100, (idle.luck ?? c.luck) + bonusAt('luck', at)), posture);
    const cycleXp = tier.xp * (1 + bonusAt('XP', at) / 100) * post.reward;
    const cycleItems = tier.items[0] + Math.floor(rng() * (tier.items[1] - tier.items[0] + 1));
    const roll = rng();
    let eventId: string | undefined;
    let kind: 'bad' | 'good' | undefined;
    if (roll < odds.bad) {
      const ev = job.bad[Math.floor(rng() * job.bad.length)];
      // Sem repetição: o mesmo evento ruim não sai em ciclos consecutivos.
      if (ev.id !== lastBadId) { eventId = ev.id; kind = 'bad'; }
    } else if (roll < odds.bad + odds.good) {
      eventId = job.good.id; kind = 'good';
    }
    if (eventId && kind) {
      const decision = decisions[String(cycleNo)];
      if (!decision) {
        // O ciclo ainda não valeu: o evento só se aplica depois da escolha.
        pendingEvent = { cycle: cycleNo, eventId, kind };
        break;
      }
      let xpGain = cycleXp;
      let itemsGain = cycleItems;
      if (kind === 'bad') {
        const adj = adjustedBadEffect(idle.profession, eventId, posture)!;
        if (decision === 'safe') {
          // Segura: metade do dano, mas perde o XP do ciclo.
          hp = Math.max(1, hp - Math.floor((c.maxHp * Math.floor(adj.hpPct / 2)) / 100));
          mana -= Math.floor(adj.mana / 2);
          xpGain = 0;
        } else {
          // Ousada: dano total, +25% de XP no ciclo.
          hp = Math.max(1, hp - Math.floor((c.maxHp * adj.hpPct) / 100));
          mana -= adj.mana;
          xpGain = cycleXp * 1.25;
        }
        lastBadId = eventId;
      } else if (decision === 'trade') {
        // Trocar: os itens extra viram XP, em vez de itens.
        xpGain = cycleXp + job.good.extra * TRADE_XP_PER_ITEM;
      } else {
        // Guardar: os itens extra entram como sempre.
        itemsGain = cycleItems + job.good.extra;
      }
      events.push(eventId);
      mana -= tier.mana;
      xp += xpGain;
      itemsFloat += itemsGain * post.reward;
      cycles++;
      if (kind === 'bad' && hp <= (c.maxHp * HP_FLOOR_PCT) / 100) hpPaused = true;
    } else {
      mana -= tier.mana;
      xp += cycleXp;
      itemsFloat += cycleItems * post.reward;
      cycles++;
    }
    if (mana <= 0) { mana = 0; exhausted = true; }
  }
  const items = Math.floor(itemsFloat + 1e-9);
  const bonus = c.goddessBonus === 'worker' ? Math.ceil(items * 0.15) : 0;
  // `xpFloat` é o XP acumulado sem o piso: a tela do evento usa para
  // mostrar o ganho exato do ciclo pendente (diferença dos pisos), sem
  // reimplementar a conta (regra dos valores reais, 0.6.46).
  return { cycles, total, items: items + bonus, bonus, mana, hp, events, exhausted, hpPaused, pendingEvent, done: !pendingEvent && (exhausted || hpPaused || elapsed >= total), item: job.items[idle.city], value: tier.value, xp: Math.floor(xp + 1e-9), xpFloat: xp };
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
export function eventLine(profession: Profession, eventId: string, posture: WorkPosture = 'balanced') {
  const job = JOBS[profession];
  const bad = job.bad.find((x) => x.id === eventId);
  if (bad) {
    const adj = adjustedBadEffect(profession, eventId, posture)!;
    const effects = [adj.hpPct && `-${adj.hpPct}% HP`, adj.mana && `-${adj.mana} ${manaUnit()}`].filter(Boolean).join(', ');
    return t('core.work.event_bad', { name: eventName(eventId), effects });
  }
  return t('core.work.event_good', { name: eventName(eventId), extra: job.good.extra });
}

/**
 * Opções de um evento pendente com as consequências em VALORES REAIS
 * (tela de Trabalho em telas, 0.6.46 — proposta do Pablo §3): HP/Mana
 * perdidos em pontos (não só %), o saldo ao fim do ciclo já com o custo
 * de Mana do ciclo, e o XP do herói que o ciclo rende em cada escolha
 * (diferença dos pisos do acumulado, a mesma conta do `previewWork`).
 * Nenhuma mecânica muda: é só a leitura exata do que a escolha aplica.
 */
export function eventChoices(c: Character, now = Date.now()) {
  if (!c.idle) return null;
  const r = previewWork(c, now);
  const pending = r.pendingEvent;
  if (!pending) return null;
  const idle = c.idle;
  const posture = idle.posture ?? 'balanced';
  const tier = TIERS[idle.city];
  // XP base do ciclo pendente: mesma fórmula do preview (buff de XP ativo
  // no instante do ciclo × recompensa da postura).
  const buffs = idle.buffs ?? c.activeEffects.map((e) => ({ ...e, from: 0, to: e.endsAt }));
  const at = idle.startedAt + (pending.cycle - 1) * CYCLE_MS;
  const xpBonus = buffs.filter((b) => b.stat === 'XP' && b.from <= at && at < b.to).reduce((a, b) => a + b.value, 0);
  const cycleXpFloat = tier.xp * (1 + xpBonus / 100) * POSTURES[posture].reward;
  const xpGain = (gainFloat: number) => Math.floor(r.xpFloat + gainFloat + 1e-9) - r.xp;
  const base = {
    eventId: pending.eventId, cycle: pending.cycle, total: r.total,
    hp: r.hp, mana: r.mana, cycleMana: tier.mana,
    cycleXp: xpGain(cycleXpFloat), guaranteedXp: r.xp, guaranteedItems: r.items, item: r.item,
  };
  if (pending.kind === 'bad') {
    const adj = adjustedBadEffect(idle.profession, pending.eventId, posture)!;
    const option = (hpPct: number, mana: number, gainFloat: number) => {
      const hpLoss = Math.floor((c.maxHp * hpPct) / 100);
      return {
        hpPct, mana, hpLoss, manaLoss: mana,
        hpAfter: Math.max(1, r.hp - hpLoss),
        manaAfter: Math.max(0, r.mana - mana - tier.mana),
        xpGain: xpGain(gainFloat),
      };
    };
    return {
      ...base, kind: 'bad' as const,
      potential: { hpPct: adj.hpPct, mana: adj.mana, hpLoss: Math.floor((c.maxHp * adj.hpPct) / 100) },
      safe: option(Math.floor(adj.hpPct / 2), Math.floor(adj.mana / 2), 0),
      bold: option(adj.hpPct, adj.mana, cycleXpFloat * 1.25),
    };
  }
  const extra = JOBS[idle.profession].good.extra;
  return {
    ...base, kind: 'good' as const,
    keep: { extra, xpGain: xpGain(cycleXpFloat), manaAfter: Math.max(0, r.mana - tier.mana) },
    trade: { extra, xp: extra * TRADE_XP_PER_ITEM, xpGain: xpGain(cycleXpFloat + extra * TRADE_XP_PER_ITEM), manaAfter: Math.max(0, r.mana - tier.mana) },
  };
}
export type WorkEventChoices = NonNullable<ReturnType<typeof eventChoices>>;

/**
 * Prévia do encerramento (0.6.46, proposta §5): só os ciclos completos
 * pagam — recompensas garantidas até agora e o que fica para trás ao
 * encerrar cedo (ciclo em andamento e, se houver, o evento pendente,
 * cujo ciclo ainda não valeu). Mesma fonte do relatório final.
 */
export function endWorkPreview(c: Character, now = Date.now()) {
  if (!c.idle) return null;
  const r = previewWork(c, now);
  return {
    cycles: r.cycles, total: r.total, items: r.items, bonus: r.bonus, item: r.item,
    xp: r.xp, pendingEvent: r.pendingEvent, done: r.done,
    remaining: Math.max(0, r.total - r.cycles),
  };
}

/**
 * Decide um mini evento pendente e retoma o trabalho a partir desse ciclo.
 * A decisão fica guardada em `idle.decisions[ciclo]`; como o sorteio é
 * determinístico (semente = início do trabalho), o próximo `previewWork`
 * reproduz os mesmos sorteios e continua depois do evento decidido.
 */
export function resolveWorkEvent(c: Character, choice: WorkChoice): Character {
  if (!c.idle) throw Error(t('core.error.work_no_pending'));
  const r = previewWork(c);
  if (!r.pendingEvent) throw Error(t('core.error.work_no_pending'));
  const valid = r.pendingEvent.kind === 'bad' ? choice === 'safe' || choice === 'bold' : choice === 'keep' || choice === 'trade';
  if (!valid) throw Error(t('core.error.work_bad_choice'));
  return { ...c, idle: { ...c.idle, decisions: { ...(c.idle.decisions ?? {}), [r.pendingEvent.cycle]: choice }, pendingNotified: undefined } };
}

/**
 * Aplica na hora o que cada ciclo concluído já causou: HP e Mana do personagem acompanham o trabalho.
 * Um evento novo não é aplicado na hora: o trabalho pausa nele, gera UMA só notificação
 * (`work.event_pending`) e só continua depois da decisão (`resolveWorkEvent`).
 * É idempotente e devolve o próprio `c` quando nada mudou.
 */
export function progressWork(c: Character, now = Date.now()): Character {
  if (!c.idle) return c;
  const idle = { ...c.idle, baseHp: c.idle.baseHp ?? c.hp, baseMana: c.idle.baseMana ?? c.mana };
  const r = previewWork({ ...c, idle }, now);
  const pending = r.pendingEvent;
  const pendingNew = !!pending && idle.pendingNotified !== pending.cycle;
  if (!pendingNew && c.hp === r.hp && c.mana === r.mana && c.idle.baseHp !== undefined && c.idle.baseMana !== undefined && c.idle.notified === r.events.length) return c;
  let n: Character = { ...c, hp: r.hp, mana: r.mana, idle: { ...idle, notified: r.events.length, pendingNotified: pending ? pending.cycle : undefined } };
  if (pendingNew && pending) {
    // A postura vai no parâmetro para a linha do evento sair com os números ajustados.
    n = notice(n, 'work.event_pending', 'work', pending.kind === 'bad' ? 2 : 1, { profession: idle.profession, event: pending.eventId, posture: idle.posture ?? 'balanced' });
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
  // Um evento pendente no fim não valeu: só os ciclos decididos entram no relatório.
  const key = r.exhausted ? 'work.exhausted' : r.hpPaused ? 'work.hp_low' : r.cycles < r.total ? 'work.stopped' : 'work.completed';
  // `events` guarda a lista de IDs (plano § 3.5): o resumo só é montado
  // na renderização (`resolveParams`), no idioma ativo.
  // A fila do clone usa as mesmas chaves do trabalho, com o parâmetro
  // `owner: 'clone'` marcando-a como do Clone (a renderização do marcador
  // no texto é do Lote 3 — ver plano §4.2).
  return notice(n, key, 'work', r.exhausted || hurt ? 3 : 2, { profession, item: r.item, amount: r.items, bonus: r.bonus, xp: r.xp, mana: spent, hp: lostHp, events: r.events.join(','), ...(c.idle!.owner === 'clone' ? { owner: 'clone' } : {}) }, n.hp < n.maxHp * 0.5 ? 'cidade' : 'inventario');
}
/** Encerra sozinho quando o prazo acaba, a Mana zera ou o HP bate no piso — nunca com evento pendente:
 * nesse caso o trabalho fica pausado até a decisão (`resolveWorkEvent`) ou o encerramento manual. */
export function settleWork(c: Character, now = Date.now()): Character {
  if (!c.idle) return c;
  const r = previewWork(c, now);
  if (r.done) return finishWork(c, now);
  return c;
}
