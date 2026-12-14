import './style.css';
import { arena, cloneTimer, fightTimer, page, workChoiceLines, workTimer, type UiState } from './ui/views';
import { TRAVEL_COST, addCardToDeck, addGold, clearReadNotices, consumeItem, craft, createCharacter, expireEffects, removeCardFromDeck, removeItem, sellItem, serviceCost, spendAttributePoint, countItem, travelBlock } from './core/rules';
import { closeIfa, setIfaPage, syncIfa, tickIfa, toggleIfa } from './ui/ifa';
import { milestones } from './core/events';
import { LANGUAGE_KEY, getLanguage, initLanguage, isLanguage, setLanguage, t } from './core/i18n';
import { THEME_KEY, isTheme, readTheme, storeTheme } from './core/themes';
import { itemName, resolveParams, skinMissionTitle, skinName, waifuName } from './core/data-names';
import { CURRENT_VERSION, SAVE_KEYS, deleteSave, hasUnreadableSave, loadLineage, loadSave, migrate, readLineage, saveCharacter, saveLineage } from './core/save';
import { advanceTime, createSuccessor, pendingAncestor, recordDeath } from './core/lineage';
import { abandon, accept, buyScroll, claim, hunt, refreshBoard, register } from './core/guild';
import { rematchBlock } from './core/combat';
import { findMonsterById } from './core/monsters';
import { clearWaifu, selectWaifu } from './core/waifus';
import { acceptSkinMission, completeSkinMission, equipSkin, missionById, waifuSkinOf } from './core/skins';
import { waifuLine } from './core/data-names';
import { loadDeckPreset, saveDeckPreset, setBattlePosture } from './core/preparation';
import { eventChoices, finishWork, progressWork, resolveWorkEvent, settleWork, startWork } from './core/work';
import { fightStartBlock, finishFight, progressFight, settleFight, startContinuousFight } from './core/fightIdle';
import { createClone, settleClone } from './core/clone';
import type { Character, City, Profession, WorkChoice, WorkPosture } from './core/types';

const app = document.querySelector<HTMLDivElement>('#app')!;
/** Idioma: escolha salva > idioma do save > detecção do navegador (só na primeira vez). */
const saved = loadSave();
initLanguage(saved?.language);
let character: Character | null = saved?.character ?? null;
const ui: UiState = { lineage: loadLineage(), page: 'personagem', theme: readTheme(), toast: '', modal: '', filter: 'all', deckFilter: 'livres', deckTab: 'cards' };
let replayTimer = 0;
let toastTimer = 0;

/** O render recria o HTML; guarda o que o jogador já preencheu nos formulários. */
const FIELDS = '#create-form input, #create-form select, input[name=profession], #duration, #fight-duration';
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
  document.documentElement.dataset.theme = ui.theme;
  document.documentElement.lang = getLanguage();
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('ui.meta.description'));
  const modalScroll = app.querySelector('.modal')?.scrollTop ?? 0;
  const restore = keepFields();
  app.innerHTML = page(character, ui);
  restore();
  syncIfa(character);
  setIfaPage(ui.page);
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
  const next = milestones(expireEffects(settleClone(settleFight(progressFight(settleWork(progressWork(passage.character)))))));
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
    ping(freshNotice(before, character!) || t('ui.toast.news'));
    if (ui.modal !== 'combat') render();
  } else {
    const timer = app.querySelector('#work-timer');
    if (timer) timer.innerHTML = workTimer(character);
    const ftimer = app.querySelector('#fight-timer');
    if (ftimer) ftimer.innerHTML = fightTimer(character);
    const ctimer = app.querySelector('#clone-timer');
    if (ctimer) ctimer.innerHTML = cloneTimer(character);
  }
}
/** Texto do aviso mais recente criado entre dois estados, para o toast. */
function freshNotice(before: Character, after: Character, keys?: string[]) {
  const known = new Set(before.notices.map((n) => n.id));
  const n = after.notices.find((x) => !known.has(x.id) && (!keys || keys.includes(x.key)));
  return n ? t(n.key, resolveParams(n.params)) : '';
}
function goTo(target: string) { ui.page = target; closeModal(); window.scrollTo(0, 0); }
/** Caçar em telas (0.6.33): entrar em Caçar pela navegação (ou pelo IFA /
 * notificações) sempre abre a lista de regiões — a preparação e a região
 * aberta vivem só dentro do fluxo, que usa `goTo('cacar')` direto. */
function goToHuntHome() { ui.huntRegion = undefined; ui.huntPrep = undefined; ui.huntConfirm = undefined; goTo('cacar'); }
function closeModal() { ui.modal = ''; ui.cardDetail = undefined; ui.replay = undefined; ui.waifuSay = undefined; clearTimeout(replayTimer); }
/** Último clique no retrato de uma Waifu (efeito de clique, 0.6.32): 1,5 s
 * de espera entre falas para não virar spam. */
let lastWaifuSayAt = 0;
/** Avança a luta um passo por vez, atualizando apenas a arena. O passo
 * da intervenção da companheira fica 2× mais tempo na tela (o destaque da
 * Waifu precisa ser lido antes do próximo passo). */
function playReplay() {
  clearTimeout(replayTimer);
  const r = ui.replay;
  // Correção 0.6.45: se o último quadro é o da intervenção (a Waifu
  // zerou o HP do oponente), a reprodução tem um passo a mais — o
  // destaque fica o tempo normal (2×, pelo `shown.waifu` abaixo) e só
  // então o resultado entra, sem o overlay por cima (ver `arena`).
  const total = r ? r.frames.length + (r.frames[r.frames.length - 1]?.waifu ? 1 : 0) : 0;
  if (!r || r.step >= total) return;
  // Com o registro, as estatísticas ou a folha de detalhes de uma carta
  // abertos a reprodução pausa: o jogador lê sem o passo seguinte recriar
  // a tela e perder a rolagem (0.6.43 — o detalhe abre sobre a arena sem
  // fechar a luta e sobrevive ao re-render porque vive no UiState).
  if (r.log || r.stats || ui.cardDetail) { replayTimer = window.setTimeout(playReplay, 500); return; }
  const shown = r.frames[r.step - 1];
  const wait = 1300 * (shown?.waifu ? 2 : 1);
  replayTimer = window.setTimeout(() => {
    r.step++;
    const box = app.querySelector('#arena');
    if (box) box.innerHTML = arena(r);
    playReplay();
  }, wait);
}

/** Inicia uma luta manual e abre a arena (o caminho da caçada manual):
 * extraído do handler de `data-fight` para a confirmação da preparação
 * (`confirm-fight`, 0.6.33) reutilizar o mesmo caminho — mesmas guardas,
 * mesmo replay. Limpa o estado da Caçar em telas: a luta começou, a
 * preparação acabou (a região aberta fica, para voltar à tela dela ao
 * fechar a arena). */
function beginFight(target: string, kind: 'hunt' | 'exam' | 'duel') {
  const cc = character;
  if (!cc) return;
  const r = hunt(cc, target, kind === 'exam');
  update(r.character);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  ui.replay = { monster: target, avatar: cc.avatar, waifu: cc.waifu, waifuSkin: cc.waifu ? waifuSkinOf(cc, cc.waifu) : undefined, kind, rematch: rematchBlock(r.character, target), summary: r.summary, outcome: r.outcome, frames: r.frames, start: r.start, step: still ? r.frames.length + 1 : 0 };
  ui.modal = 'combat';
  ui.huntPrep = undefined;
  ui.huntConfirm = undefined;
  playReplay();
}

function pay(c: Character, cost: number, tx: string | { key: string; params?: import('./core/types').Params }) {
  if (c.gold < cost) throw Error(t('core.error.no_gold'));
  return addGold(c, -cost, tx);
}
function handle(el: HTMLElement) {
  const d = el.dataset;
  if (d.language) {
    // Troca de idioma pelo controle segmentado (criação de personagem e Ajustes): grava no save (se houver personagem) e o redesenho no fim do clique mostra a tela no novo idioma.
    if (!isLanguage(d.language)) return;
    setLanguage(d.language);
    if (character) update(character);
    return;
  }
  if (d.theme) {
    // Troca de tema pelo seletor (criação de personagem e Ajustes): aplica
    // na hora e persiste só no navegador; o redesenho no fim do clique
    // mostra a tela no novo tema. Sem mudança no save.
    if (!isTheme(d.theme)) return;
    ui.theme = d.theme;
    storeTheme(d.theme);
    return;
  }
  if (d.page) { if (d.deckTab === 'cards' || d.deckTab === 'preparation' || d.deckTab === 'companion') ui.deckTab = d.deckTab; if (d.guildTab === 'board' || d.guildTab === 'people') ui.guildTab = d.guildTab; if (d.page === 'cacar') return goToHuntHome(); if (d.page === 'trabalhar') { ui.workScreen = undefined; ui.workResolved = undefined; } return goTo(d.page); }
  // Trabalho em telas (0.6.46): navegação entre principal/Detalhes/Encerrar
  // e o Continuar do resumo "Evento resolvido" (volta à principal — ou à
  // tela de decisão, se outro evento já esperava).
  if (d.workScreen) { ui.workScreen = d.workScreen === 'details' || d.workScreen === 'end' ? d.workScreen : undefined; return goTo('trabalhar'); }
  if (d.workContinue) { ui.workResolved = undefined; ui.workScreen = undefined; return goTo('trabalhar'); }
  if (d.deckTab) { if (d.deckTab === 'cards' || d.deckTab === 'preparation' || d.deckTab === 'companion') ui.deckTab = d.deckTab; return; }
  if (d.guildTab) { if (d.guildTab === 'board' || d.guildTab === 'people') ui.guildTab = d.guildTab; return; }
  if (d.close !== undefined) return closeModal();
  if (d.deckFilter) { ui.deckFilter = d.deckFilter; return; }
  if (d.replay && ui.replay) {
    if (d.replay === 'log') { ui.replay.log = !ui.replay.log; return; }
    if (d.replay === 'stats') { ui.replay.stats = !ui.replay.stats; return; }
    if (d.replay === 'again') {
      // Revanche (notas de arena, GDD 0.6.30): nova luta normal contra o
      // mesmo monstro, com a mesma postura e o mesmo deck salvos — o mesmo
      // caminho da caçada manual (`hunt()`), então as guardas valem de novo
      // (HP < 25%, sem deck, Mana da carta mais barata; chefe em cooldown
      // nem chega aqui, porque o botão não aparece — o cooldown global de
      // 12 h é do Lote 2). A luta anterior já foi aplicada; esta é outra luta.
      const target = ui.replay.monster;
      const cc = character;
      if (!cc) return;
      const blocked = rematchBlock(cc, target);
      if (blocked === 'boss') throw Error(t('ui.arena.rematch_boss'));
      if (blocked) throw Error(blocked);
      const r = hunt(cc, target, false);
      update(r.character);
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ui.replay = { monster: target, avatar: cc.avatar, waifu: cc.waifu, waifuSkin: cc.waifu ? waifuSkinOf(cc, cc.waifu) : undefined, kind: 'hunt', rematch: rematchBlock(r.character, target), summary: r.summary, outcome: r.outcome, frames: r.frames, start: r.start, step: still ? r.frames.length + 1 : 0 };
      ui.modal = 'combat';
      return playReplay();
    }
    if (d.replay === 'flee') {
      // Fugir encerra a exibição da luta e volta para Caçar. A luta é
      // pré-simulada (`fight()` já aplicou o resultado quando a caçada
      // começou) e a arena só reproduz os passos — o botão abandona a
      // exibição e não muda recompensa, HP ou Mana (ver GDD 0.6.26).
      if (confirm(t('ui.arena.flee_confirm'))) closeModal();
      return;
    }
  }
  if (d.modal) { closeModal(); ui.modal = d.modal; return; }
  if (d.chooseAvatar) {
    // Carta de lore do avatar: marca o avatar no formulário de criação e fecha o modal.
    // O render no fim do clique preserva o radio marcado (keepFields em main.ts).
    const radio = app.querySelector<HTMLInputElement>(`input[name="avatar"][value="${d.chooseAvatar}"]`);
    if (radio) radio.checked = true;
    closeModal();
    return;
  }
  if (d.filter) { ui.filter = d.filter; return; }
  const c = character;
  if (!c) return;
  if (d.goto) { update({ ...c, notices: c.notices.map((n) => (n.id === d.notice ? { ...n, read: true } : n)) }); if (d.goto === 'ajustes') { closeModal(); ui.modal = 'settings'; return; }
    if (d.goto === 'cacar') return goToHuntHome();
    return goTo(d.goto); }
  if (d.add) return update({ ...c, deck: addCardToDeck(c.deck, d.add, c.level) });
  if (d.remove) return update({ ...c, deck: removeCardFromDeck(c.deck, Number(d.remove)) });
  if (d.attribute) return update(spendAttributePoint(c, d.attribute as 'power' | 'resistance' | 'luck'));
  if (d.waifuRemove !== undefined) { ui.waifuSay = undefined; update(clearWaifu(c)); return ping(t('ui.toast.waifu_removed')); }
  if (d.waifu) { ui.waifuSay = undefined; update(selectWaifu(c, d.waifu)); return ping(t('ui.toast.waifu_chosen', { name: waifuName(d.waifu) })); }
  // Skins das Waifus (GDD 0.6.36): detalhe da Waifu, pré-visualização e
  // equipamento da skin, missões da Guilda (aceitar/concluir) e o atalho
  // "Ver a skin" da missão (abre o detalhe já na skin).
  if (d.waifuDetail) { ui.waifuDetail = d.waifuDetail; ui.waifuSkinPreview = undefined; ui.waifuSay = undefined; return; }
  if (d.waifuDetailBack !== undefined) { ui.waifuDetail = undefined; ui.waifuSkinPreview = undefined; ui.waifuSay = undefined; return; }
  if (d.skinPreview) { ui.waifuSkinPreview = d.skinPreview; return; }
  if (d.skinEquip && ui.waifuDetail) { const id = ui.waifuDetail; update(equipSkin(c, id, d.skinEquip)); return ping(t('ui.toast.skin_equipped', { skin: skinName(id, d.skinEquip), name: waifuName(id) })); }
  if (d.skinMissionAccept) { update(acceptSkinMission(c, d.skinMissionAccept)); return ping(t('ui.toast.skin_mission_accepted', { title: skinMissionTitle(d.skinMissionAccept), name: waifuName(missionById(d.skinMissionAccept)!.waifuId) })); }
  if (d.skinMissionComplete) { const m = missionById(d.skinMissionComplete)!; update(completeSkinMission(c, d.skinMissionComplete)); return ping(t('ui.toast.skin_mission_done', { skin: skinName(m.waifuId, m.skinId), name: waifuName(m.waifuId) })); }
  if (d.skinView) { const [wid, sid] = d.skinView.split(':'); ui.waifuDetail = wid; ui.waifuSkinPreview = sid; ui.waifuSay = undefined; ui.deckTab = 'companion'; return goTo('deck'); }
  if (d.waifuSay) {
    // Efeito de clique na Waifu (0.6.32): fala aleatória, sem custo, sem
    // afinidade e sem efeito em combate. Na aba Companheira o balão + brilho
    // aparecem no card; na arena (e na ficha do Herói) a fala vai ao toast.
    const now = Date.now();
    if (now - lastWaifuSayAt < 1500) return;
    lastWaifuSayAt = now;
    const line = waifuLine(d.waifuSay, 1 + Math.floor(Math.random() * 3));
    if (ui.page === 'deck' && ui.deckTab === 'companion') { ui.waifuSay = { id: d.waifuSay, line }; return; }
    return ping(line);
  }
  if (d.battlePosture) return update(setBattlePosture(c, d.battlePosture));
  if (d.savePreset !== undefined) return update(saveDeckPreset(c, Number(d.savePreset)));
  if (d.loadPreset !== undefined) return update(loadDeckPreset(c, Number(d.loadPreset)));
  // Caçar em telas (0.6.33): navegação entre as telas. `huntRegion` abre a
  // tela da região; `prepMonster` abre a preparação (o modo vem junto no
  // botão do card); `prepMode` troca o modo dentro da preparação;
  // `prepContinue` lê a duração escolhida e abre a confirmação;
  // `prepBack` volta da confirmação para a preparação.
  if (d.huntRegion) { ui.huntRegion = d.huntRegion; ui.huntPrep = undefined; ui.huntConfirm = undefined; return goTo('cacar'); }
  if (d.huntBack) { if (d.huntBack === 'regions') ui.huntRegion = undefined; ui.huntPrep = undefined; ui.huntConfirm = undefined; return goTo('cacar'); }
  if (d.prepMonster) {
    // Alvo desconhecido lança (o handler de clique exibe a mensagem).
    findMonsterById(d.prepMonster);
    ui.huntPrep = { monster: d.prepMonster, mode: d.prepMode === 'continuous' ? 'continuous' : 'single', duration: 360 };
    ui.huntConfirm = undefined;
    return goTo('cacar');
  }
  if (d.prepMode && ui.huntPrep) { ui.huntPrep.mode = d.prepMode === 'continuous' ? 'continuous' : 'single'; ui.huntConfirm = undefined; return; }
  if (d.prepContinue) {
    if (!ui.huntPrep) return;
    if (ui.huntPrep.mode === 'continuous') {
      const sel = app.querySelector<HTMLSelectElement>('#fight-duration');
      if (sel) ui.huntPrep.duration = Number(sel.value);
    }
    ui.huntConfirm = true;
    return goTo('cacar');
  }
  if (d.prepBack) { ui.huntConfirm = undefined; return goTo('cacar'); }
  if (d.fight || d.exam || d.duel) {
    const target = (d.fight ?? d.exam ?? d.duel)!;
    return beginFight(target, d.exam ? 'exam' : d.duel ? 'duel' : 'hunt');
  }
  if (d.travel) {
    const city = d.travel as City;
    const why = travelBlock(c, city);
    if (why) throw Error(why);
    update({ ...pay(c, TRAVEL_COST, { key: 'wallet.travel', params: { city } }), city });
    return ping(t('ui.toast.arrived', { city }));
  }
  if (d.sell) {
    const qty = Number(d.qty);
    const item = c.inventory.find((x) => x.id === d.sell);
    if (item && qty > 1 && !confirm(t('ui.confirm.sell', { qty, item: itemName(item.id) }))) return;
    return update(sellItem(c, d.sell, qty));
  }
  if (d.use) { update(consumeItem(c, d.use)); return ping(t('ui.toast.used', { item: itemName(d.use) })); }
  if (d.discard) { if (confirm(t('ui.confirm.discard', { item: itemName(d.discard) }))) update(removeItem(c, d.discard, countItem(c, d.discard))); return; }
  if (d.craft) { update(craft(c, d.craft)); return ping(t('ui.toast.crafted', { item: itemName(d.craft) })); }
  if (d.accept) return update(accept(c, d.accept));
  if (d.claim) { update(claim(c, d.claim)); return ping(t('ui.toast.contract_done')); }
  if (d.abandon) return update(abandon(c, d.abandon));
  if (d.scroll) { update(buyScroll(c, d.scroll)); return ping(t('ui.toast.effect_on')); }
  if (d.read) return update({ ...c, notices: c.notices.map((n) => (n.id === d.read ? { ...n, read: true } : n)) });
  switch (d.action) {
    case 'read-all': return update({ ...c, notices: c.notices.map((n) => ({ ...n, read: true })) });
    case 'clear-read': return update(clearReadNotices(c));
    case 'refresh-board': { update(refreshBoard(c)); return ping(t('ui.toast.board')); }
    case 'register-guild': update(register(c)); return ping(t('ui.toast.guild_registered'));
    case 'meal':
    case 'sleep': {
      if (c.idle) throw Error(t('core.error.stop_work_first'));
      if (c.idleFight) throw Error(t('core.error.stop_fight_first'));
      if (c.hp >= c.maxHp && c.mana >= c.maxMana) throw Error(t('core.error.hp_mana_full'));
      const full = d.action === 'sleep';
      const paid = pay(c, serviceCost(c, full ? 50 : 20, full), { key: full ? 'wallet.inn' : 'wallet.tavern' });
      update({ ...paid, hp: full ? c.maxHp : Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * 0.35)), mana: full ? c.maxMana : Math.min(c.maxMana, c.mana + Math.floor(c.maxMana * 0.2)) });
      return ping(full ? t('ui.toast.restored') : t('ui.toast.meal_done'));
    }
    case 'create-clone': { update(createClone(c)); return ping(t('ui.toast.clone_created')); }
    case 'start-work':
      ui.workScreen = undefined; ui.workResolved = undefined;
      return update(startWork(c, app.querySelector<HTMLInputElement>('input[name=profession]:checked')!.value as Profession, Number(app.querySelector<HTMLSelectElement>('#duration')!.value), undefined, app.querySelector<HTMLInputElement>('input[name=posture]:checked')?.value as WorkPosture | undefined));
    case 'resolve-work-event': {
      // Fotografia das consequências ANTES de resolver (valores reais de
      // `eventChoices`), para a tela "Evento resolvido" confirmar a decisão.
      const choice = d.choice as WorkChoice;
      const ch = eventChoices(c);
      const next = resolveWorkEvent(c, choice);
      if (ch) ui.workResolved = { eventId: ch.eventId, decisionKey: 'ui.work.resolved_' + choice, lines: workChoiceLines(ch, choice) };
      ui.workScreen = undefined;
      return update(next);
    }
    case 'stop-work': { ui.workScreen = undefined; ui.workResolved = undefined; update(finishWork(c)); return ping(t('ui.toast.work_done')); }
    case 'confirm-fight': {
      // Confirmação da preparação (0.6.33): luta única usa o caminho da
      // caçada manual (guardas + arena); a contínua usa o início da
      // sequência com a duração guardada na preparação. As guardas são
      // revalidadas aqui — o botão já vem desabilitado, mas o estado pode
      // ter mudado entre a preparação e a confirmação.
      const prep = ui.huntPrep;
      if (!prep) return;
      if (prep.mode === 'continuous') {
        const blocked = fightStartBlock(c);
        if (blocked) throw Error(blocked);
        update(startContinuousFight(c, prep.monster, prep.duration));
        ui.huntPrep = undefined;
        ui.huntConfirm = undefined;
        return ping(t('ui.toast.fight_started'));
      }
      return beginFight(prep.monster, 'hunt');
    }
    case 'stop-fight': { update(finishFight(c, Date.now(), true)); return ping(t('ui.toast.fight_done')); }
    case 'backup': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: CURRENT_VERSION, language: getLanguage(), character: c, lineage: ui.lineage }, null, 2)], { type: 'application/json' }));
      a.download = 'brave-isekai-save.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return update({ ...c, lastBackup: Date.now() });
    }
    case 'reset':
      if (confirm(t('ui.confirm.delete_save'))) { deleteSave(); character = null; goTo('personagem'); }
  }
}

document.querySelector('#ifa-host')?.addEventListener('click', (event) => {
  // O IFA mostra detalhes e leva à tela da atividade; iniciar ou encerrar continua na própria tela.
  // Com duas atividades (Clone), cada balão leva à sua tela.
  const t = event.target as HTMLElement;
  const openBtn = t.closest<HTMLElement>('[data-ifa-open]');
  if (openBtn) { closeIfa(); const target = openBtn.dataset.ifaTarget; if (target === 'cacar') goToHuntHome(); else if (target === 'trabalhar' || character?.idle) goTo('trabalhar'); render(); return; }
  const balloon = t.closest<HTMLElement>('.ifa');
  if (balloon) toggleIfa(balloon.dataset.key);
});
document.addEventListener('click', (event) => { if (!(event.target as HTMLElement).closest('#ifa-host')) closeIfa(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeIfa(); });
/** Abre a folha de detalhes da carta tocada (0.6.43): os valores reais do
 * contexto viajam no atributo da carta (base no Deck, contextual+selo na
 * preparação/arena), então o detalhe mostra exatamente o número da frente,
 * sem recalcular. */
function openCardDetail(cardEl: HTMLElement) {
  let values;
  try { values = JSON.parse(cardEl.dataset.cardValues || '[]'); } catch { values = []; }
  ui.cardDetail = { id: cardEl.dataset.cardDetail!, values, element: cardEl.dataset.cardElement || undefined };
  render();
}
/** Correção 0.6.44 (teste ao vivo do Pablo): rolar a página mesmo que
 * pouco durante a intervenção da Waifu travava a batalha com o destaque
 * preso na tela. Um gesto de rolagem curto ainda gera clique ao soltar o
 * dedo — e clique em carta/log/estatísticas abre telas que PAUSAM a
 * reprodução. Guarda onde o toque começou e suprime o clique se o dedo
 * se moveu (foi rolagem, não toque). */
let pointerDownAt: { x: number; y: number } | null = null;
app.addEventListener('pointerdown', (event) => { pointerDownAt = { x: event.clientX, y: event.clientY }; });
app.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (pointerDownAt && Math.hypot(event.clientX - pointerDownAt.x, event.clientY - pointerDownAt.y) > 12) { pointerDownAt = null; return; }
  pointerDownAt = null;
  // Folha de detalhes (0.6.43): tocar fora (no backdrop) ou no ×/Fechar
  // fecha só o detalhe — na arena a luta continua atrás, pausada.
  if (target.dataset.cardDetailBackdrop) { ui.cardDetail = undefined; render(); return; }
  if (target.closest('[data-card-detail-close]')) { ui.cardDetail = undefined; render(); return; }
  // Durante o destaque da intervenção o toque atravessa o overlay
  // (pointer-events:none no CSS) para a rolagem funcionar; mas toque na
  // arena nesse momento não abre detalhe/log/estatísticas nem foge — a
  // reprodução segue e o destaque sai no tempo normal (0.6.44). Fechar o
  // modal (× fora da arena) continua valendo.
  if (target.closest('#arena') && app.querySelector('.waifu-spotlight')) return;
  const el = target.closest<HTMLElement>('button');
  if (!el) {
    // Toque na carta (qualquer variante A/B/C) abre os detalhes. Botões
    // dentro da carta (Equipar no Deck) caem no fluxo normal abaixo e
    // NÃO abrem detalhes.
    const cardEl = target.closest<HTMLElement>('[data-card-detail]');
    if (cardEl) openCardDetail(cardEl);
    return;
  }
  if (el.getAttribute('type') === 'submit') return;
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
  // Duração da luta contínua na preparação (0.6.33): guarda no estado da
  // preparação para a confirmação não depender do formulário desmontado —
  // sem isso, trocar o modo e voltar zerava a duração para 6 h.
  if (input.id === 'fight-duration' && ui.huntPrep) { ui.huntPrep.duration = Number(input.value); return; }
  if (input.id !== 'import-save' || !input.files?.[0]) return;
  try {
    const data = JSON.parse(await input.files[0].text());
    const next = migrate(data).character;
    if (!character || confirm(t('ui.confirm.replace_backup'))) {
      if (data.lineage) { ui.lineage = readLineage(data.lineage); saveLineage(ui.lineage); }
      update(next); goTo('personagem'); passTime(); ping(t('ui.toast.backup_imported'));
    }
  } catch { ping(t('core.error.bad_save')); }
  render();
});
app.addEventListener('submit', (event) => {
  const form = event.target as HTMLFormElement;
  if (form.id !== 'create-form') return;
  event.preventDefault();
  const d = new FormData(form);
  const name = String(d.get('name')).trim();
  if (!name) { ping(t('ui.toast.need_name')); return render(); }
  const input = { name, sex: d.get('sex') as Character['sex'], avatar: String(d.get('avatar')), gameClass: d.get('gameClass') as Character['gameClass'], goddessBonus: d.get('goddessBonus') as Character['goddessBonus'] };
  const ancestor = pendingAncestor(ui.lineage);
  update(ancestor && d.get('heir') ? createSuccessor(input, ancestor) : createCharacter(input));
  if (ancestor) { ui.lineage = { heroes: ui.lineage.heroes }; saveLineage(ui.lineage); }
  goTo('personagem');
  ping(t('ui.toast.created'));
  render();
});

document.addEventListener('keydown', (event) => {
  // Escape fecha primeiro a folha de detalhes da carta (0.6.43); sem ela,
  // fecha o modal como sempre (na arena, encerra a exibição da luta).
  if (event.key === 'Escape' && ui.cardDetail) { ui.cardDetail = undefined; render(); return; }
  if (event.key === 'Escape' && ui.modal) { closeModal(); render(); }
  // Carta focada pelo teclado: Enter/Espaço abre os detalhes, como o toque.
  if ((event.key === 'Enter' || event.key === ' ') && event.target instanceof HTMLElement && event.target.dataset.cardDetail) {
    event.preventDefault();
    openCardDetail(event.target);
  }
});
// Outra aba salvou, trocou o idioma ou o tema: recarrega para não sobrescrever o progresso dela.
window.addEventListener('storage', (event) => {
  if (event.key !== null && ![...SAVE_KEYS, LANGUAGE_KEY, THEME_KEY].includes(event.key)) return;
  const reloaded = loadSave();
  initLanguage(reloaded?.language);
  ui.theme = readTheme();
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
if (!character && hasUnreadableSave()) ping(t('ui.toast.save_unreadable'));
tick();
render();
setInterval(tick, 1000);
