/**
 * Indicador Flutuante de Atividade (IFA).
 * Vive fora do #app para não reiniciar a animação a cada redesenho, mas não guarda estado próprio
 * sobre a atividade: tudo vem de `character.idle` (syncIfa quando o personagem muda, tickIfa a cada segundo).
 * O único estado local é visual: painel aberto e quantos mini eventos já foram avisados.
 */
import { icon } from './icons';
import { CYCLE_MS, JOBS, TIERS, previewWork } from '../core/work';
import type { Character, Profession } from '../core/types';

const ACTIVITY: Record<Profession, { glyph: string; label: string; anim: string }> = {
  Flores: { glyph: 'leaf', label: 'Coletando Ervas', anim: 'sway' },
  'Minérios': { glyph: 'pick', label: 'Minerando', anim: 'swing' },
  Agricultura: { glyph: 'wheat', label: 'Colhendo', anim: 'sway' },
  Lenhador: { glyph: 'axe', label: 'Cortando Madeira', anim: 'swing' },
  'Algodão': { glyph: 'cotton', label: 'Colhendo Algodão', anim: 'bob' },
};
/** Chave da atividade atual; vazia quando não há nada em andamento. */
export const activityKey = (c: Character | null) => (c?.idle ? `work:${c.idle.profession}` : '');

export const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = String(m).padStart(2, '0'), ss = String(r).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

/** Descrição curta de um mini evento, com o efeito que ele teve. */
export function eventText(profession: Profession, name: string) {
  const job = JOBS[profession];
  const bad = job.bad.find((x) => x.name === name);
  if (bad) return `${name}: ${[bad.hpPct && `-${bad.hpPct}% HP`, bad.mana && `-${bad.mana} Mana`].filter(Boolean).join(', ')}`;
  return `${name}: +${job.good.extra} itens`;
}
const isBad = (profession: Profession, name: string) => JOBS[profession].bad.some((x) => x.name === name);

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
  const groups = [...new Set(r.events)].map((name) => ({ name, count: r.events.filter((x) => x === name).length, bad: isBad(idle.profession, name), text: eventText(idle.profession, name) }));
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
let seen = { start: 0, count: 0 };
let onEvents: (message: string) => void = () => {};
/** Quem usa o IFA decide onde mostrar os avisos de mini eventos (ex.: só fora da tela de Trabalho). */
export const setIfaEvents = (fn: (message: string) => void) => { onEvents = fn; };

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
  el.setAttribute('aria-label', `${a.label}. Ver detalhes do trabalho.`);
  el.innerHTML = `<span class="ifa-ico ${a.anim}">${icon(a.glyph)}</span><span class="ifa-body"><span class="ifa-text">${a.label}<i class="dots" aria-hidden="true"><b>.</b><b>.</b><b>.</b></i></span><small class="ifa-time" data-f="time"></small></span><i class="ifa-alert" hidden title="A Mana não dura até o fim do trabalho">!</i><span class="ifa-bar" aria-hidden="true"><i data-f="bar"></i></span>`;
  panel.innerHTML = `<h4>${icon(a.glyph)}<span>Trabalho: ${c!.idle!.profession} · ${c!.idle!.city}</span></h4>
    <dl><div><dt>Decorrido</dt><dd data-f="elapsed"></dd></div><div><dt>Restante</dt><dd data-f="left"></dd></div><div><dt>Ciclo</dt><dd data-f="cycle"></dd></div><div><dt>Coletado</dt><dd data-f="items"></dd></div><div><dt>XP</dt><dd data-f="xp"></dd></div><div><dt>Mana</dt><dd data-f="mana"></dd></div><div><dt>HP</dt><dd data-f="hp"></dd></div></dl>
    <p class="ifa-warn" data-f="warn" hidden></p>
    <h5>Mini eventos</h5><ul class="ifa-events" data-f="events"></ul>
    <button type="button" class="btn small primary" data-ifa-open>Abrir Trabalho</button>`;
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
  set(h, 'time', `${clock(s.left)}${s.warn ? ' · Mana acabando' : ''}`);
  const bar = h.querySelector<HTMLElement>('[data-f="bar"]');
  if (bar) bar.style.width = `${Math.min(100, (s.elapsed / s.total) * 100).toFixed(1)}%`;
  h.querySelector('.ifa')?.classList.toggle('warn', !!s.warn);
  const alert = h.querySelector<HTMLElement>('.ifa-alert');
  if (alert) alert.hidden = !s.warn;
  set(h, 'elapsed', clock(s.elapsed));
  set(h, 'left', clock(s.left));
  set(h, 'cycle', `${s.cycle} de ${s.cycles}`);
  set(h, 'items', `${s.items}x ${s.item}`);
  set(h, 'xp', `+${s.xp}`);
  set(h, 'mana', `${s.mana} / ${s.maxMana}`);
  set(h, 'hp', `${s.hp} / ${s.maxHp}`);
  const warn = h.querySelector<HTMLElement>('[data-f="warn"]');
  if (warn) {
    warn.hidden = !s.warn;
    if (s.warn) warn.textContent = `Mana insuficiente para o tempo restante: sem contar eventos futuros, o trabalho para por exaustão por volta das ${new Date(s.warn.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} (ciclo ${s.warn.cycle} de ${s.warn.cycles}). Recupere Mana ou encerre antes.`;
  }
  const list = h.querySelector<HTMLElement>('[data-f="events"]');
  const html = s.groups.length
    ? s.groups.map((g) => `<li class="${g.bad ? 'bad' : 'good'}"><b>${g.count}x</b> ${g.text}</li>`).join('')
    : '<li class="none">Nenhum até agora (um sorteio a cada 15 min).</li>';
  if (list && list.innerHTML !== html) list.innerHTML = html;

  // Avisos: só dos mini eventos novos desde que o jogo está aberto (o resto vai para o relatório).
  const start = c.idle.startedAt;
  if (seen.start !== start) { seen = { start, count: s.events.length }; return; }
  if (s.events.length > seen.count) {
    const fresh = s.events.slice(seen.count).map((name) => eventText(c.idle!.profession, name));
    seen.count = s.events.length;
    onEvents(fresh.join(' · '));
  }
}
