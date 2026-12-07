import './style.css';
import { arena, page, workTimer, type UiState } from './ui/views';
import { TRAVEL_COST, addCardToDeck, addGold, clearReadNotices, consumeItem, craft, createCharacter, expireEffects, removeCardFromDeck, removeItem, sellItem, serviceCost, spendAttributePoint, countItem, travelBlock } from './core/rules';
import { closeIfa, syncIfa, tickIfa, toggleIfa } from './ui/ifa';
import { milestones } from './core/events';
import { LANGUAGE_KEY, getLanguage, initLanguage, isLanguage, setLanguage, t } from './core/i18n';
import { SAVE_KEYS, deleteSave, hasUnreadableSave, loadLineage, loadSave, migrate, readLineage, saveCharacter, saveLineage } from './core/save';
import { advanceTime, createSuccessor, pendingAncestor, recordDeath } from './core/lineage';
import { abandon, accept, buyScroll, claim, hunt, refreshBoard, register } from './core/guild';
import { finishWork, progressWork, settleWork, startWork } from './core/work';
import type { Character, City, Profession } from './core/types';

const app = document.querySelector<HTMLDivElement>('#app')!;
const readTheme = () => { try { return localStorage.getItem('brave-isekai-theme') === 'dark'; } catch { return false; } };
/** Idioma: escolha salva > idioma do save > detecção do navegador (só na primeira vez). */
const saved = loadSave();
initLanguage(saved?.language);
let character: Character | null = saved?.character ?? null;
const ui: UiState = { lineage: loadLineage(), page: 'personagem', dark: readTheme(), toast: '', modal: '', filter: 'Todas', deckFilter: 'livres' };
let replayTimer = 0;
let fastReplay = false;
let toastTimer = 0;

/** O render recria o HTML; guarda o que o jogador já preencheu nos formulários. */
const FIELDS = '#create-form input, #create-form select, input[name=profession], #duration';
const fieldKey = (el: HTMLInputElement) => `${el.id || el.name}|${el.type === 'radio' ? el.value : ''}`;
function keepFields() {
  const kept = new Map([...app.querySelectorAll<HTMLInputElement>(FIELDS)].map((el) => [fieldKey(el), { value: el.value, checked: el.checked }]));
  return () => app.querySelectorAll<HTMLInputElement>(FIELDS).forEach((el) => {
    const old = kept.get(fieldKey(el));
    if (!old) return;
    if (el.type === 'radio' || el.type === 'checkbox') el.checked = old.checked;
    else el.value = old.value;
  });
}
function render() {
  document.documentElement.dataset.theme = ui.dark ? 'dark' : 'light';
  document.documentElement.lang = getLanguage();
  const modalScroll = app.querySelector('.modal')?.scrollTop ?? 0;
  const restore = keepFields();
  app.innerHTML = page(character, ui);
  restore();
  syncIfa(character);
  const modal = app.querySelector('.modal');
  if (modal) modal.scrollTop = modalScroll;
}
function update(next: Character) { character = next; saveCharacter(next); syncIfa(next); }
function ping(message: string) {
  ui.toast = message;
  clearTimeout(toastTimer);
  // O toast também aparece sem redesenhar a tela (ex.: aviso de mini evento vindo do relógio).
  const shownNow = app.querySelector('.toast');
  if (shownNow) shownNow.textContent = message;
  else if (character) app.insertAdjacentHTML('beforeend', '<div class="toast" role="status"></div>'), (app.querySelector('.toast') as HTMLElement).textContent = message;
  toastTimer = window.setTimeout(() => { ui.toast = ''; app.querySelector('.toast')?.remove(); }, 3000);
}
/** Aplica idade, fim do trabalho e efeitos. Retorna true se o personagem morreu de velhice. */
function passTime() {
  if (!character) return false;
  const passage = advanceTime(character);
  if (passage.death) {
    // Grava o Livro dos Heróis antes de remover o personagem.
    ui.lineage = recordDeath(ui.lineage, passage.death);
    saveLineage(ui.lineage);
    deleteSave();
    character = null;
    syncIfa(null);
    goTo('personagem');
    return true;
  }
  const next = milestones(expireEffects(settleWork(progressWork(passage.character))));
  if (next !== character) update(next);
  return false;
}
/** Atualiza o que depende do relógio. */
function tick() {
  if (!character) return;
  const before = character;
  if (passTime()) return render();
  tickIfa(character);
  if (character !== before) {
    ping(freshNotice(before, character!) || 'Há novidades nas Notificações.');
    if (ui.modal !== 'combat') render();
  } else {
    const timer = app.querySelector('#work-timer');
    if (timer) timer.innerHTML = workTimer(character);
  }
}
/** Texto do aviso mais recente criado entre dois estados, para o toast. */
function freshNotice(before: Character, after: Character, keys?: string[]) {
  const known = new Set(before.notices.map((n) => n.id));
  const n = after.notices.find((x) => !known.has(x.id) && (!keys || keys.includes(x.key)));
  return n ? t(n.key, n.params) : '';
}
function goTo(target: string) { ui.page = target; closeModal(); window.scrollTo(0, 0); }
function closeModal() { ui.modal = ''; ui.replay = undefined; clearTimeout(replayTimer); }
/** Avança a luta um passo por vez, atualizando apenas a arena. */
function playReplay() {
  clearTimeout(replayTimer);
  const r = ui.replay;
  if (!r || r.step >= r.frames.length) return;
  replayTimer = window.setTimeout(() => {
    r.step++;
    const box = app.querySelector('#arena');
    if (box) box.innerHTML = arena(r);
    playReplay();
  }, r.fast ? 650 : 1300);
}

function pay(c: Character, cost: number, label: string) {
  if (c.gold < cost) throw Error('Ouro insuficiente.');
  return addGold(c, -cost, label);
}
function handle(el: HTMLElement) {
  const d = el.dataset;
  if (d.page) return goTo(d.page);
  if (d.close !== undefined) return closeModal();
  if (d.deckFilter) { ui.deckFilter = d.deckFilter; return; }
  if (d.replay && ui.replay) {
    if (d.replay === 'skip') ui.replay.step = ui.replay.frames.length;
    else ui.replay.fast = fastReplay = !ui.replay.fast;
    return playReplay();
  }
  if (d.modal) { closeModal(); ui.modal = d.modal; return; }
  if (d.filter) { ui.filter = d.filter; return; }
  if (d.action === 'theme') {
    ui.dark = !ui.dark;
    try { localStorage.setItem('brave-isekai-theme', ui.dark ? 'dark' : 'light'); } catch { /* tema não é essencial */ }
    return;
  }
  const c = character;
  if (!c) return;
  if (d.goto) { update({ ...c, notices: c.notices.map((n) => (n.id === d.notice ? { ...n, read: true } : n)) }); if (d.goto === 'ajustes') { closeModal(); ui.modal = 'settings'; return; }
    return goTo(d.goto); }
  if (d.add) return update({ ...c, deck: addCardToDeck(c.deck, d.add, c.level) });
  if (d.remove) return update({ ...c, deck: removeCardFromDeck(c.deck, Number(d.remove)) });
  if (d.attribute) return update(spendAttributePoint(c, d.attribute as 'power' | 'resistance' | 'luck'));
  if (d.fight || d.exam || d.duel) {
    const target = (d.fight ?? d.exam ?? d.duel)!;
    const r = hunt(c, target, !!d.exam);
    update(r.character);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ui.replay = { monster: target, avatar: c.avatar, summary: r.summary, outcome: r.outcome, frames: r.frames, start: r.start, step: still ? r.frames.length : 0, fast: fastReplay };
    ui.modal = 'combat';
    return playReplay();
  }
  if (d.travel) {
    const city = d.travel as City;
    const why = travelBlock(c, city);
    if (why) throw Error(why);
    update({ ...pay(c, TRAVEL_COST, `Viagem para ${city}`), city });
    return ping(`Você chegou a ${city}.`);
  }
  if (d.sell) {
    const qty = Number(d.qty);
    const item = c.inventory.find((x) => x.id === d.sell);
    if (item && qty > 1 && !confirm(`Vender ${qty}x ${item.name}?`)) return;
    return update(sellItem(c, d.sell, qty));
  }
  if (d.use) { update(consumeItem(c, d.use)); return ping(`${d.use} utilizado.`); }
  if (d.discard) { if (confirm(`Descartar todo o estoque de ${d.discard}?`)) update(removeItem(c, d.discard, countItem(c, d.discard))); return; }
  if (d.craft) { update(craft(c, d.craft)); return ping(`${d.craft} fabricado.`); }
  if (d.accept) return update(accept(c, d.accept));
  if (d.claim) { update(claim(c, d.claim)); return ping('Contrato entregue!'); }
  if (d.abandon) return update(abandon(c, d.abandon));
  if (d.scroll) { update(buyScroll(c, d.scroll)); return ping('Efeito ativado.'); }
  if (d.read) return update({ ...c, notices: c.notices.map((n) => (n.id === d.read ? { ...n, read: true } : n)) });
  switch (d.action) {
    case 'read-all': return update({ ...c, notices: c.notices.map((n) => ({ ...n, read: true })) });
    case 'clear-read': return update(clearReadNotices(c));
    case 'refresh-board': { update(refreshBoard(c)); return ping('Mural atualizado.'); }
    case 'register-guild': update(register(c)); return ping('Registro na Guilda concluído!');
    case 'meal':
    case 'sleep': {
      if (c.idle) throw Error('Encerre o trabalho antes de descansar.');
      if (c.hp >= c.maxHp && c.mana >= c.maxMana) throw Error('HP e Mana já estão cheios.');
      const full = d.action === 'sleep';
      const paid = pay(c, serviceCost(c, full ? 50 : 20, full), full ? 'Hospedaria' : 'Taverna');
      update({ ...paid, hp: full ? c.maxHp : Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * 0.35)), mana: full ? c.maxMana : Math.min(c.maxMana, c.mana + Math.floor(c.maxMana * 0.2)) });
      return ping(full ? 'HP e Mana restaurados.' : 'Refeição concluída.');
    }
    case 'start-work':
      return update(startWork(c, app.querySelector<HTMLInputElement>('input[name=profession]:checked')!.value as Profession, Number(app.querySelector<HTMLSelectElement>('#duration')!.value)));
    case 'stop-work': { update(finishWork(c)); return ping('Trabalho encerrado. Veja o relatório nas Notificações.'); }
    case 'backup': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 3, language: getLanguage(), character: c, lineage: ui.lineage }, null, 2)], { type: 'application/json' }));
      a.download = 'brave-isekai-save.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return update({ ...c, lastBackup: Date.now() });
    }
    case 'reset':
      if (confirm('Apagar o personagem salvo neste navegador?')) { deleteSave(); character = null; goTo('personagem'); }
  }
}

document.querySelector('#ifa-host')?.addEventListener('click', (event) => {
  // O IFA mostra detalhes e leva à tela da atividade; iniciar ou encerrar continua na própria tela.
  const t = event.target as HTMLElement;
  if (t.closest('[data-ifa-open]')) { closeIfa(); if (character?.idle) { goTo('trabalhar'); render(); } return; }
  if (t.closest('.ifa')) toggleIfa();
});
document.addEventListener('click', (event) => { if (!(event.target as HTMLElement).closest('#ifa-host')) closeIfa(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeIfa(); });
app.addEventListener('click', (event) => {
  const el = (event.target as HTMLElement).closest<HTMLElement>('button');
  if (!el || el.getAttribute('type') === 'submit') return;
  try {
    // Atualiza idade e trabalho antes de qualquer ação; se a vida acabou, a ação é descartada.
    if (!passTime()) {
      const before = character;
      handle(el);
      const news = before && character && freshNotice(before, character, ['level.up', 'guild.ready', 'guild.ready.seals']);
      if (news) ping(news);
    }
  } catch (e) { ping((e as Error).message); }
  render();
});
app.addEventListener('change', async (event) => {
  const input = event.target as HTMLInputElement;
  if (input.id === 'language-select') {
    if (!isLanguage(input.value)) return;
    setLanguage(input.value);
    // Grava o idioma no save (se houver personagem) e redesenha: as
    // notificações antigas usam chave + parâmetros e são re-traduzidas.
    if (character) update(character);
    render();
    return;
  }
  if (input.id !== 'import-save' || !input.files?.[0]) return;
  try {
    const data = JSON.parse(await input.files[0].text());
    const next = migrate(data).character;
    if (!character || confirm('Substituir o personagem atual pelo backup?')) {
      if (data.lineage) { ui.lineage = readLineage(data.lineage); saveLineage(ui.lineage); }
      update(next); goTo('personagem'); passTime(); ping('Backup importado.');
    }
  } catch { ping('Arquivo de save inválido.'); }
  render();
});
app.addEventListener('submit', (event) => {
  const form = event.target as HTMLFormElement;
  if (form.id !== 'create-form') return;
  event.preventDefault();
  const d = new FormData(form);
  const name = String(d.get('name')).trim();
  if (!name) { ping('Informe um nome.'); return render(); }
  const input = { name, sex: d.get('sex') as Character['sex'], avatar: String(d.get('avatar')), gameClass: d.get('gameClass') as Character['gameClass'], goddessBonus: d.get('goddessBonus') as Character['goddessBonus'] };
  const ancestor = pendingAncestor(ui.lineage);
  update(ancestor && d.get('heir') ? createSuccessor(input, ancestor) : createCharacter(input));
  if (ancestor) { ui.lineage = { heroes: ui.lineage.heroes }; saveLineage(ui.lineage); }
  goTo('personagem');
  ping('Personagem criado!');
  render();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && ui.modal) { closeModal(); render(); }
});
// Outra aba salvou ou trocou o idioma: recarrega para não sobrescrever o progresso dela.
window.addEventListener('storage', (event) => {
  if (event.key !== null && ![...SAVE_KEYS, LANGUAGE_KEY].includes(event.key)) return;
  const reloaded = loadSave();
  initLanguage(reloaded?.language);
  character = reloaded?.character ?? null;
  ui.lineage = loadLineage();
  if (!character) { ui.page = 'personagem'; closeModal(); }
  if (ui.modal !== 'combat') render();
});

// PWA: aplica automaticamente a nova versão assim que o novo service worker assume.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  window.addEventListener('load', async () => (await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })).update());
}
if (!character && hasUnreadableSave()) ping('Seu save não pôde ser aberto. Uma cópia foi preservada no navegador.');
tick();
render();
setInterval(tick, 1000);
