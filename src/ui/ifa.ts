/**
 * Indicador Flutuante de Atividade (IFA).
 * Vive fora do #app para não reiniciar a animação a cada redesenho, mas não guarda estado próprio
 * sobre a atividade: tudo vem de `character.idle` / `character.idleFight` (syncIfa quando o personagem muda, tickIfa a cada segundo).
 * O único estado local é visual: qual painel está aberto. Os avisos de mini evento vêm das notificações do jogo.
 * Com o Clone ativo há duas atividades ao mesmo tempo (luta do herói + trabalho do clone) e dois balões (Lote 3).
 */
import { icon } from './icons';
import { locale, t } from '../core/i18n';
import { itemName, monsterName, resolveParams } from '../core/data-names';
import { CYCLE_MS, JOBS, TIERS, eventLine, manaUnit, previewWork } from '../core/work';
import { previewFight, type FightPreview } from '../core/fightIdle';
import type { Character, Profession } from '../core/types';

const ACTIVITY: Record<Profession, { glyph: string; key: string; anim: string }> = {
  flores: { glyph: 'leaf', key: 'ui.ifa.activity.flores', anim: 'sway' },
  minerios: { glyph: 'pick', key: 'ui.ifa.activity.minerios', anim: 'swing' },
  agricultura: { glyph: 'wheat', key: 'ui.ifa.activity.agricultura', anim: 'sway' },
  lenhador: { glyph: 'axe', key: 'ui.ifa.activity.lenhador', anim: 'swing' },
  algodao: { glyph: 'cotton', key: 'ui.ifa.activity.algodao', anim: 'bob' },
};
/** Chaves das atividades em andamento (`work:<profissão>` e/ou `fight:<monstro>`); vazia quando não há nada. */
export const activityKeys = (c: Character | null): string[] => [
  ...(c?.idle ? [`work:${c.idle.profession}`] : []),
  ...(c?.idleFight ? [`fight:${c.idleFight.monster}`] : []),
];
/** Compatibilidade (pré-Lote 3): a chave da atividade única — a primeira
 * de `activityKeys` (o trabalho, quando há duas filas com o Clone). */
export const activityKey = (c: Character | null): string => activityKeys(c)[0] ?? '';

export const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = String(m).padStart(2, '0'), ss = String(r).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

const eventText = eventLine;
const isBad = (profession: Profession, eventId: string) => JOBS[profession].bad.some((x) => x.id === eventId);

function lastCycle(c: Character, r: ReturnType<typeof previewWork>) {
  if (r.done) return null;
  const cost = TIERS[c.idle!.city].mana;
  const stop = r.cycles + Math.ceil(r.mana / cost);
  return stop < r.total ? { at: c.idle!.startedAt + stop * CYCLE_MS, cycle: stop, cycles: r.total } : null;
}

/** Situação do trabalho num instante, derivada do estado real (a mesma conta do relatório final). */
export function ifaStatus(c: Character, now = Date.now()) {
  const idle = c.idle!;
  const total = idle.duration * 60_000;
  const r = previewWork(c, now);
  const groups = [...new Set(r.events)].map((name) => ({ name, count: r.events.filter((x) => x === name).length, bad: isBad(idle.profession, name), text: eventText(idle.profession, name, idle.posture ?? 'balanced') }));
  return {
    elapsed: Math.min(total, Math.max(0, now - idle.startedAt)), left: Math.max(0, idle.startedAt + total - now), total,
    cycle: Math.min(r.total, r.cycles + 1), cycles: r.total, done: r.cycles, item: r.item, items: r.items, xp: r.xp, mana: r.mana, hp: r.hp, maxMana: c.maxMana, maxHp: c.maxHp,
    events: r.events, groups,
    /**
     * Se a Mana atual não cobre os ciclos restantes. Usa só o que já aconteceu (Mana de agora e custo fixo por ciclo):
     * nunca simula sorteios futuros, para o aviso não revelar eventos que ainda vão ocorrer.
     */
    warn: lastCycle(c, r),
  };
}

/** Aviso projetado da luta contínua (espelho do aviso de Mana do trabalho):
 * a partir da média gasta por luta até agora (Mana e HP), projeta em que
 * luta a sequência para — sem simular lutas futuras, para o aviso não
 * revelar o resultado delas. `null` = sem parada projetada antes do fim. */
export interface FightWarn { kind: 'mana' | 'hp'; at: number; fight: number; fights: number; }
export function fightWarn(c: Character, r: FightPreview): FightWarn | null {
  if (r.done || r.fights === 0) return null;
  const f = c.idleFight!;
  const out: FightWarn[] = [];
  const manaSpent = (f.baseMana ?? c.mana) - r.mana;
  if (manaSpent > 0 && r.mana > 0) {
    const stop = r.fights + Math.ceil(r.mana / (manaSpent / r.fights));
    if (stop < r.total) out.push({ kind: 'mana', at: f.startedAt + stop * CYCLE_MS, fight: stop, fights: r.total });
  }
  const hpLost = (f.baseHp ?? c.hp) - r.hp;
  if (hpLost > 0 && r.hp > 0) {
    const stop = r.fights + Math.ceil(r.hp / (hpLost / r.fights));
    if (stop < r.total) out.push({ kind: 'hp', at: f.startedAt + stop * CYCLE_MS, fight: stop, fights: r.total });
  }
  return out.sort((a, b) => a.fight - b.fight)[0] ?? null;
}

/** Situação da luta contínua num instante, derivada do estado real (a mesma conta do relatório final). */
export function ifaFightStatus(c: Character, now = Date.now()) {
  const f = c.idleFight!;
  const total = f.duration * 60_000;
  const r = previewFight(c, now);
  return {
    elapsed: Math.min(total, Math.max(0, now - f.startedAt)), left: Math.max(0, f.startedAt + total - now), total,
    fight: Math.min(r.total, r.fights + 1), fights: r.total, done: r.fights,
    wins: r.wins, losses: r.losses, draws: r.draws, gold: r.gold, xp: r.xp, drops: r.drops,
    hp: r.hp, mana: r.mana, maxHp: c.maxHp, maxMana: c.maxMana, level: r.level,
    stopReason: r.stopReason, finished: r.done,
    warn: fightWarn(c, r),
  };
}

/** Página atual no host (0.6.46): na tela de Trabalho o balão do trabalho
 * some via CSS — a tela já mostra tudo e o indicador só duplicava. */
export const setIfaPage = (page: string) => { const h = host(); if (h) h.dataset.page = page; };

let shown: string[] = [];
let leaving = new Map<string, number>();
let open: string | null = null;
const host = () => document.querySelector<HTMLElement>('#ifa-host');
const set = (root: ParentNode, field: string, text: string) => {
  const el = root.querySelector<HTMLElement>(`[data-f="${field}"]`);
  if (el && el.textContent !== text) el.textContent = text;
};
function applyOpen() {
  const h = host();
  if (!h) return;
  h.querySelectorAll<HTMLElement>('.ifa-panel').forEach((p) => { p.hidden = p.dataset.key !== open; });
  h.querySelectorAll<HTMLElement>('.ifa').forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.key === open)));
}
export const toggleIfa = (key?: string) => { const k = key ?? shown[0]; open = open === k ? null : (k ?? null); applyOpen(); };
export const closeIfa = () => { open = null; applyOpen(); };

const pairEls = (h: HTMLElement, key: string) => ({
  el: h.querySelector<HTMLButtonElement>(`.ifa[data-key="${key}"]`),
  panel: h.querySelector<HTMLElement>(`.ifa-panel[data-key="${key}"]`),
});
const swapIn = (el: HTMLElement, hadOne: boolean) => { if (hadOne) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); } };

function buildWorkPair(c: Character, key: string, hadOne: boolean) {
  const h = host()!;
  const a = ACTIVITY[c!.idle!.profession];
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'ifa';
  el.dataset.key = key;
  el.setAttribute('aria-controls', 'ifa-panel-work');
  el.setAttribute('aria-label', `${t(a.key)}. ${t('ui.ifa.details')}`);
  el.innerHTML = `<span class="ifa-ico ${a.anim}">${icon(a.glyph)}</span><span class="ifa-body"><span class="ifa-text">${t(a.key)}<i class="dots" aria-hidden="true"><b>.</b><b>.</b><b>.</b></i></span><small class="ifa-time" data-f="time"></small></span><i class="ifa-alert" hidden title="${t('ui.ifa.mana_warn_title')}">!</i><span class="ifa-bar" aria-hidden="true"><i data-f="bar"></i></span>`;
  const panel = document.createElement('div');
  panel.className = 'ifa-panel';
  panel.id = 'ifa-panel-work';
  panel.dataset.key = key;
  panel.innerHTML = `<h4>${icon(a.glyph)}<span>${t('ui.ifa.panel_title', resolveParams({ profession: c!.idle!.profession, city: c!.idle!.city }))}</span></h4>
    <dl><div><dt>${t('ui.ifa.elapsed')}</dt><dd data-f="elapsed"></dd></div><div><dt>${t('ui.ifa.left')}</dt><dd data-f="left"></dd></div><div><dt>${t('ui.ifa.cycle')}</dt><dd data-f="cycle"></dd></div><div><dt>${t('ui.ifa.collected')}</dt><dd data-f="items"></dd></div><div><dt>${t('ui.work.hero_xp')}</dt><dd data-f="xp"></dd></div><div><dt>${manaUnit()}</dt><dd data-f="mana"></dd></div><div><dt>HP</dt><dd data-f="hp"></dd></div></dl>
    <p class="ifa-warn" data-f="warn" hidden></p>
    <h5>${t('ui.ifa.events_title')}</h5><ul class="ifa-events" data-f="events"></ul>
    <button type="button" class="btn small primary" data-ifa-open data-ifa-target="trabalhar">${t('ui.ifa.open_work')}</button>`;
  h.append(el, panel);
  swapIn(el, hadOne);
}

function buildFightPair(c: Character, key: string, hadOne: boolean) {
  const h = host()!;
  const monster = c!.idleFight!.monster;
  const name = monsterName(monster);
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'ifa';
  el.dataset.key = key;
  el.setAttribute('aria-controls', 'ifa-panel-fight');
  el.setAttribute('aria-label', `${t('ui.ifa.activity.fight', { monster: name })}. ${t('ui.ifa.details_fight')}`);
  el.innerHTML = `<span class="ifa-ico bob">${icon('swords')}</span><span class="ifa-body"><span class="ifa-text">${t('ui.ifa.activity.fight', { monster: name })}<i class="dots" aria-hidden="true"><b>.</b><b>.</b><b>.</b></i></span><small class="ifa-time" data-f="time"></small></span><i class="ifa-alert" hidden title="${t('ui.ifa.fight_warn_title')}">!</i><span class="ifa-bar" aria-hidden="true"><i data-f="bar"></i></span>`;
  const panel = document.createElement('div');
  panel.className = 'ifa-panel';
  panel.id = 'ifa-panel-fight';
  panel.dataset.key = key;
  panel.innerHTML = `<h4>${icon('swords')}<span>${t('ui.ifa.fight_panel_title', { monster: name, city: c!.idleFight!.city })}</span></h4>
    <dl><div><dt>${t('ui.ifa.elapsed')}</dt><dd data-f="elapsed"></dd></div><div><dt>${t('ui.ifa.left')}</dt><dd data-f="left"></dd></div><div><dt>${t('ui.stats.fights')}</dt><dd data-f="fight"></dd></div><div><dt>${t('ui.stats.wins')}</dt><dd data-f="wins"></dd></div><div><dt>${t('ui.currency.gold')}</dt><dd data-f="gold"></dd></div><div><dt>XP</dt><dd data-f="xp"></dd></div><div><dt>${t('ui.ifa.drops')}</dt><dd data-f="drops"></dd></div><div><dt>${manaUnit()}</dt><dd data-f="mana"></dd></div><div><dt>HP</dt><dd data-f="hp"></dd></div></dl>
    <p class="ifa-warn" data-f="warn" hidden></p>
    <button type="button" class="btn small primary" data-ifa-open data-ifa-target="cacar">${t('ui.ifa.open_fight')}</button>`;
  h.append(el, panel);
  swapIn(el, hadOne);
}

export function syncIfa(c: Character | null) {
  const keys = activityKeys(c);
  if (keys.join('|') === shown.join('|')) return;
  const h = host();
  if (!h) return;
  const prev = shown;
  shown = keys;
  for (const old of prev) {
    if (keys.includes(old)) continue;
    if (open === old) open = null;
    const { el, panel } = pairEls(h, old);
    if (!el && !panel) continue;
    panel?.setAttribute('hidden', '');
    el?.classList.add('out');
    // O balão sai da interface quando a animação termina (ou em 400 ms, se animações estiverem desligadas).
    const id = window.setTimeout(() => { el?.remove(); panel?.remove(); leaving.delete(old); }, 400);
    leaving.set(old, id);
  }
  for (const k of keys) {
    const pending = leaving.get(k);
    if (pending !== undefined) {
      // A atividade voltou antes da saída terminar: cancela a remoção.
      clearTimeout(pending);
      leaving.delete(k);
      pairEls(h, k).el?.classList.remove('out');
    }
    if (h.querySelector(`.ifa[data-key="${k}"]`)) continue;
    if (k.startsWith('fight:')) buildFightPair(c!, k, prev.length > 0);
    else buildWorkPair(c!, k, prev.length > 0);
  }
  applyOpen();
  tickIfa(c);
}

function tickWorkPair(c: Character, now: number, el: HTMLButtonElement, panel: HTMLElement) {
  const s = ifaStatus(c, now);
  set(el, 'time', `${clock(s.left)}${s.warn ? ` · ${t('ui.ifa.mana_low')}` : ''}`);
  const bar = el.querySelector<HTMLElement>('[data-f="bar"]');
  if (bar) bar.style.width = `${Math.min(100, (s.elapsed / s.total) * 100).toFixed(1)}%`;
  el.classList.toggle('warn', !!s.warn);
  const alert = el.querySelector<HTMLElement>('.ifa-alert');
  if (alert) alert.hidden = !s.warn;
  set(panel, 'elapsed', clock(s.elapsed));
  set(panel, 'left', clock(s.left));
  set(panel, 'cycle', t('ui.ifa.cycle_count', { cycle: s.cycle, cycles: s.cycles }));
  set(panel, 'items', `${s.items}x ${itemName(s.item)}`);
  set(panel, 'xp', `+${s.xp}`);
  set(panel, 'mana', `${s.mana} / ${s.maxMana}`);
  set(panel, 'hp', `${s.hp} / ${s.maxHp}`);
  const warn = panel.querySelector<HTMLElement>('[data-f="warn"]');
  if (warn) {
    warn.hidden = !s.warn;
    if (s.warn) warn.textContent = t('ui.ifa.mana_warn', { time: new Date(s.warn.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }), cycle: s.warn.cycle, cycles: s.warn.cycles });
  }
  const list = panel.querySelector<HTMLElement>('[data-f="events"]');
  const html = s.groups.length
    ? s.groups.map((g) => `<li class="${g.bad ? 'bad' : 'good'}"><b>${g.count}x</b> ${g.text}</li>`).join('')
    : `<li class="none">${t('ui.ifa.no_events')}</li>`;
  if (list && list.innerHTML !== html) list.innerHTML = html;
}

function tickFightPair(c: Character, now: number, el: HTMLButtonElement, panel: HTMLElement) {
  const s = ifaFightStatus(c, now);
  set(el, 'time', `${clock(s.left)}${s.warn ? ` · ${t(s.warn.kind === 'mana' ? 'ui.ifa.mana_low' : 'ui.ifa.hp_low')}` : ''}`);
  const bar = el.querySelector<HTMLElement>('[data-f="bar"]');
  if (bar) bar.style.width = `${Math.min(100, (s.elapsed / s.total) * 100).toFixed(1)}%`;
  el.classList.toggle('warn', !!s.warn);
  const alert = el.querySelector<HTMLElement>('.ifa-alert');
  if (alert) alert.hidden = !s.warn;
  set(panel, 'elapsed', clock(s.elapsed));
  set(panel, 'left', clock(s.left));
  set(panel, 'fight', t('ui.ifa.cycle_count', { cycle: s.fight, cycles: s.fights }));
  set(panel, 'wins', `${s.wins}`);
  set(panel, 'gold', `+${s.gold}`);
  set(panel, 'xp', `+${s.xp}`);
  set(panel, 'drops', s.drops.length ? s.drops.map((d) => `${d.qty}× ${itemName(d.id)}`).join(' · ') : t('fight.drops_none'));
  set(panel, 'mana', `${s.mana} / ${s.maxMana}`);
  set(panel, 'hp', `${s.hp} / ${s.maxHp}`);
  const warn = panel.querySelector<HTMLElement>('[data-f="warn"]');
  if (warn) {
    warn.hidden = !s.warn;
    if (s.warn) warn.textContent = t(s.warn.kind === 'mana' ? 'ui.ifa.fight_mana_warn' : 'ui.ifa.fight_hp_warn', { time: new Date(s.warn.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }), fight: s.warn.fight, fights: s.warn.fights });
  }
}

/** Atualiza só os textos dos balões e dos painéis; chamado uma vez por segundo. */
export function tickIfa(c: Character | null, now = Date.now()) {
  const h = host();
  if (!c || !h || !shown.length) return;
  for (const k of shown) {
    const { el, panel } = pairEls(h, k);
    if (!el || !panel) continue;
    if (k.startsWith('fight:')) tickFightPair(c, now, el, panel);
    else tickWorkPair(c, now, el, panel);
  }
}
