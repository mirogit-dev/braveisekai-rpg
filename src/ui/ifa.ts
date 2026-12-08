/**
 * Indicador Flutuante de Atividade (IFA).
 * Vive fora do #app para não reiniciar a animação a cada redesenho, mas não guarda estado próprio
 * sobre a atividade: tudo vem de `character.idle` (syncIfa quando o personagem muda, tickIfa a cada segundo).
 * O único estado local é visual: painel aberto. Os avisos de mini evento vêm das notificações do jogo.
 */
import { icon } from './icons';
import { locale, t } from '../core/i18n';
import { itemName, resolveParams } from '../core/data-names';
import { CYCLE_MS, JOBS, TIERS, eventLine, manaUnit, previewWork } from '../core/work';
import type { Character, Profession } from '../core/types';

const ACTIVITY: Record<Profession, { glyph: string; key: string; anim: string }> = {
  flores: { glyph: 'leaf', key: 'ui.ifa.activity.flores', anim: 'sway' },
  minerios: { glyph: 'pick', key: 'ui.ifa.activity.minerios', anim: 'swing' },
  agricultura: { glyph: 'wheat', key: 'ui.ifa.activity.agricultura', anim: 'sway' },
  lenhador: { glyph: 'axe', key: 'ui.ifa.activity.lenhador', anim: 'swing' },
  algodao: { glyph: 'cotton', key: 'ui.ifa.activity.algodao', anim: 'bob' },
};
/** Chave da atividade atual; vazia quando não há nada em andamento. */
export const activityKey = (c: Character | null) => (c?.idle ? `work:${c.idle.profession}` : '');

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

let shown = '';
let leaving = 0;
let open = false;
const host = () => document.querySelector<HTMLElement>('#ifa-host');
const set = (root: ParentNode, field: string, text: string) => {
  const el = root.querySelector<HTMLElement>(`[data-f="${field}"]`);
  if (el && el.textContent !== text) el.textContent = text;
};
function applyOpen() {
  const h = host();
  const panel = h?.querySelector<HTMLElement>('.ifa-panel');
  const btn = h?.querySelector<HTMLElement>('.ifa');
  if (panel) panel.hidden = !open;
  btn?.setAttribute('aria-expanded', String(open));
}
export const toggleIfa = () => { open = !open; applyOpen(); };
export const closeIfa = () => { if (open) { open = false; applyOpen(); } };

export function syncIfa(c: Character | null) {
  const key = activityKey(c);
  if (key === shown) return;
  const h = host();
  if (!h) return;
  const hadOne = !!shown;
  shown = key;
  clearTimeout(leaving);
  let el = h.querySelector<HTMLButtonElement>('.ifa');
  let panel = h.querySelector<HTMLElement>('.ifa-panel');
  if (!key) {
    open = false;
    if (!el) return;
    panel?.setAttribute('hidden', '');
    el.classList.add('out');
    // O balão sai da interface quando a animação termina (ou em 400 ms, se animações estiverem desligadas).
    leaving = window.setTimeout(() => { if (!shown) h.replaceChildren(); }, 400);
    return;
  }
  const a = ACTIVITY[c!.idle!.profession];
  if (!panel) {
    panel = document.createElement('div');
    panel.className = 'ifa-panel';
    panel.id = 'ifa-panel';
    h.append(panel);
  }
  if (!el) {
    el = document.createElement('button');
    el.type = 'button';
    el.className = 'ifa';
    el.setAttribute('aria-controls', 'ifa-panel');
    h.append(el);
  }
  el.classList.remove('out');
  el.setAttribute('aria-label', `${t(a.key)}. ${t('ui.ifa.details')}`);
  el.innerHTML = `<span class="ifa-ico ${a.anim}">${icon(a.glyph)}</span><span class="ifa-body"><span class="ifa-text">${t(a.key)}<i class="dots" aria-hidden="true"><b>.</b><b>.</b><b>.</b></i></span><small class="ifa-time" data-f="time"></small></span><i class="ifa-alert" hidden title="${t('ui.ifa.mana_warn_title')}">!</i><span class="ifa-bar" aria-hidden="true"><i data-f="bar"></i></span>`;
  panel.innerHTML = `<h4>${icon(a.glyph)}<span>${t('ui.ifa.panel_title', resolveParams({ profession: c!.idle!.profession, city: c!.idle!.city }))}</span></h4>
    <dl><div><dt>${t('ui.ifa.elapsed')}</dt><dd data-f="elapsed"></dd></div><div><dt>${t('ui.ifa.left')}</dt><dd data-f="left"></dd></div><div><dt>${t('ui.ifa.cycle')}</dt><dd data-f="cycle"></dd></div><div><dt>${t('ui.ifa.collected')}</dt><dd data-f="items"></dd></div><div><dt>XP</dt><dd data-f="xp"></dd></div><div><dt>${manaUnit()}</dt><dd data-f="mana"></dd></div><div><dt>HP</dt><dd data-f="hp"></dd></div></dl>
    <p class="ifa-warn" data-f="warn" hidden></p>
    <h5>${t('ui.ifa.events_title')}</h5><ul class="ifa-events" data-f="events"></ul>
    <button type="button" class="btn small primary" data-ifa-open>${t('ui.ifa.open_work')}</button>`;
  panel.hidden = !open;
  el.setAttribute('aria-expanded', String(open));
  // Troca entre atividades: reinicia a transição suave sem piscar.
  if (hadOne) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
  tickIfa(c);
}

/** Atualiza só os textos do balão e do painel; chamado uma vez por segundo. */
export function tickIfa(c: Character | null, now = Date.now()) {
  const h = host();
  if (!c?.idle || !h || !shown) return;
  const s = ifaStatus(c, now);
  set(h, 'time', `${clock(s.left)}${s.warn ? ` · ${t('ui.ifa.mana_low')}` : ''}`);
  const bar = h.querySelector<HTMLElement>('[data-f="bar"]');
  if (bar) bar.style.width = `${Math.min(100, (s.elapsed / s.total) * 100).toFixed(1)}%`;
  h.querySelector('.ifa')?.classList.toggle('warn', !!s.warn);
  const alert = h.querySelector<HTMLElement>('.ifa-alert');
  if (alert) alert.hidden = !s.warn;
  set(h, 'elapsed', clock(s.elapsed));
  set(h, 'left', clock(s.left));
  set(h, 'cycle', t('ui.ifa.cycle_count', { cycle: s.cycle, cycles: s.cycles }));
  set(h, 'items', `${s.items}x ${itemName(s.item)}`);
  set(h, 'xp', `+${s.xp}`);
  set(h, 'mana', `${s.mana} / ${s.maxMana}`);
  set(h, 'hp', `${s.hp} / ${s.maxHp}`);
  const warn = h.querySelector<HTMLElement>('[data-f="warn"]');
  if (warn) {
    warn.hidden = !s.warn;
    if (s.warn) warn.textContent = t('ui.ifa.mana_warn', { time: new Date(s.warn.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }), cycle: s.warn.cycle, cycles: s.warn.cycles });
  }
  const list = h.querySelector<HTMLElement>('[data-f="events"]');
  const html = s.groups.length
    ? s.groups.map((g) => `<li class="${g.bad ? 'bad' : 'good'}"><b>${g.count}x</b> ${g.text}</li>`).join('')
    : `<li class="none">${t('ui.ifa.no_events')}</li>`;
  if (list && list.innerHTML !== html) list.innerHTML = html;

}
