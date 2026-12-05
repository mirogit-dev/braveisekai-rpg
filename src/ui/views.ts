import type { Character, GameClass } from '../core/types';
import { CITIES, CLASS_LABELS, GODDESS, RECIPES, TRAVEL_COST, CARD_BY_ID, attributeCap, countItem, getCardsForClass, serviceCost, shortGold, travelBlock, xpToNext } from '../core/rules';
import { REGIONS } from '../core/monsters';
import { huntBlock } from '../core/combat';
import { JOBS, TIERS, CYCLE_MS, previewWork, summarizeEvents } from '../core/work';
import { SCROLLS, board, contractLimit, nextPromotion, progressOf } from '../core/guild';
import { t } from '../core/i18n';

export interface UiState { page: string; dark: boolean; toast: string; modal: string; filter: string; report: { summary: string[]; log: string[] }; }
export const VERSION = 'BETA 0.3';
export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const fmt = (n: number) => Math.floor(n).toLocaleString('pt-BR');
const date = (n: number) => new Date(n).toLocaleString('pt-BR');
const off = (reason: unknown) => (reason ? 'disabled' : '');

export const AVATARS = [
  { id: 'avatar_01', label: 'Aventureiro', image: 'IMG_AVATAR_GALLERY_M01' },
  { id: 'avatar_02', label: 'Aventureira', image: 'IMG_AVATAR_GALLERY_F01' },
  { id: 'avatar_03', label: 'Andarilho', image: 'IMG_AVATAR_GALLERY_N01' },
];
/** Espaço reservado para arte .webp, identificado pelo ID do LOG_images. */
const art = (id: string, cls = '') => `<div class="art ${cls}" role="img" aria-label="${id}"><span>${id}</span></div>`;

const NAV = [['personagem', '♙', 'Personagem'], ['deck', '▤', 'Deck'], ['inventario', '▣', 'Inventário'], ['cidade', '⌂', 'Cidade'], ['cacar', '⚔', 'Caçar'], ['trabalhar', '✿', 'Trabalhar'], ['guilda', '⚑', 'Guilda']];

function topbar(c: Character | null, ui: UiState) {
  const unread = c?.notices.filter((n) => !n.read) ?? [];
  return `<header class="topbar"><button class="brand" data-page="personagem"><span class="brand-mark">✦</span><span>BRAVE <b>ISEKAI</b><small>RPG · ${VERSION}</small></span></button><div class="top-actions">
  ${c ? `<button class="wallet" data-modal="wallet">◈ ${shortGold(c.gold)}</button><button class="icon-btn ${unread.some((n) => n.priority === 3) ? 'alert' : ''}" data-modal="notices" aria-label="Notificações">🔔${unread.length ? `<sup>${unread.length}</sup>` : ''}</button>` : ''}
  <button class="icon-btn" data-action="theme" aria-label="Alternar tema">${ui.dark ? '☀' : '☾'}</button><button class="icon-btn" data-modal="settings" aria-label="Ajustes">⚙</button></div></header>`;
}
const heading = (k: string, title: string, d: string) => `<section class="page-heading"><div class="eyebrow">${k}</div><h1>${title}</h1><p>${d}</p></section>`;
const meter = (label: string, v: number, max: number, cls = '') => `<article class="stat-card"><small>${label}</small><strong>${fmt(v)} / ${fmt(max)}</strong><div class="meter ${cls}"><i style="width:${Math.min(100, (100 * v) / (max || 1))}%"></i></div></article>`;
const vitals = (c: Character) => `<div class="stats-grid">${meter('HP', c.hp, c.maxHp)}${meter('MANA', c.mana, c.maxMana, 'mana')}${meter('EXPERIÊNCIA', c.xp, xpToNext(c.level), 'xp')}</div>`;

function createView() {
  const classes = ['Magias ofensivas poderosas e barreiras arcanas.', 'Ataque físico, posturas e defesa pesada.', 'Cura, bênçãos e suporte.', 'Maldições, sangramento e venenos.'];
  return `<section class="welcome"><div class="eyebrow">UMA NOVA VIDA EM OUTRO MUNDO</div><h1>Sua jornada<br><em>começa agora.</em></h1><p>Você foi transportado para um mundo desconhecido. Escolha quem deseja ser e escreva sua própria história.</p></section>
  <section class="panel create-panel"><div class="eyebrow">REGISTRO DE AVENTUREIRO</div><h2>Criar personagem</h2><form id="create-form">
  <label>Nome do personagem<input name="name" maxlength="24" required placeholder="Como deseja ser chamado?"></label>
  <label>Sexo<select name="sex"><option>Masculino</option><option>Feminino</option><option>Outros</option></select></label>
  <label>Avatar</label><div class="avatar-grid">${AVATARS.map((a, i) => `<label class="choice-card"><input type="radio" name="avatar" value="${a.id}" ${i ? '' : 'checked'}>${art(a.image, 'portrait')}<b>${a.label}</b></label>`).join('')}</div>
  <label>Escolha sua classe</label><div class="class-grid">${(Object.keys(CLASS_LABELS) as GameClass[]).map((c, i) => `<label class="choice-card"><input type="radio" name="gameClass" value="${c}" ${i ? '' : 'checked'}><b>${CLASS_LABELS[c]}</b><small>${classes[i]}</small></label>`).join('')}</div>
  <label>Escolha o Bônus da Deusa</label><div class="bonus-grid">${Object.entries(GODDESS).map(([id, b], i) => `<label class="bonus-card"><input type="radio" name="goddessBonus" value="${id}" ${i ? '' : 'checked'}><b>${b.name}</b><small>${b.description}</small></label>`).join('')}</div>
  <button class="primary-btn" type="submit">Receber a bênção e iniciar jornada →</button></form></section>`;
}
function characterView(c: Character) {
  const avatar = AVATARS.find((a) => a.id === c.avatar) ?? AVATARS[0];
  const attrs = [['Poder', 'power', c.power, 'Dano das cartas de ataque e dano crítico'], ['Resistência', 'resistance', c.resistance, 'Defesa das cartas e proteção contra críticos'], ['Sorte', 'luck', c.luck, 'Chance de crítico, drops e fuga']] as const;
  return `<div class="hero">${art(avatar.image, 'portrait')}${heading('FICHA DO AVENTUREIRO', `${esc(c.name)} · Nv. ${c.level}`, `${esc(c.sex)} · ${c.age} anos · ${CLASS_LABELS[c.gameClass]} · ${c.city}`)}</div>${vitals(c)}
  ${c.deck.length ? '' : '<section class="panel callout"><b>Primeiro passo:</b> monte seu deck para poder caçar. <button class="add-btn" data-page="deck">Abrir Deck</button></section>'}
  <section class="panel"><div class="section-heading"><h2>Atributos</h2><span class="tag">${c.freeAttributePoints} pontos livres</span></div><div class="attribute-grid">${attrs.map(([n, k, v, d]) => `<div class="attribute"><div><span>${n}</span><small>${d}</small></div><b>${v}</b><button class="add-btn" data-attribute="${k}" ${off(c.freeAttributePoints <= 0 || v >= attributeCap(c.level))}>+</button></div>`).join('')}</div><p class="muted">Limite atual por atributo: ${attributeCap(c.level)} (nível + 10, máximo 100).</p></section>
  <section class="panel"><h2>Bônus da Deusa</h2><b>${GODDESS[c.goddessBonus].name}</b><p class="muted">${GODDESS[c.goddessBonus].description}</p><div class="inline-stats"><span>Ouro <b>${fmt(c.gold)}</b></span><span>Rank <b>${c.guildRank}</b></span><span>PMG <b>${fmt(c.guildMerit)}</b></span><span>Selos <b>${c.seals}</b></span></div></section>
  <section class="panel"><h2>Efeitos Ativos</h2>${c.activeEffects.map((e) => `<p>${esc(e.name)} · +${e.value} ${e.stat} · termina ${date(e.endsAt)}</p>`).join('') || '<p class="muted">Nenhum efeito temporário ativo.</p>'}</section>`;
}
function deckView(c: Character) {
  const all = getCardsForClass(c.gameClass).slice().sort((a, b) => a.level - b.level || a.number - b.number);
  const equipped = c.deck.map((id, i) => ({ card: CARD_BY_ID.get(id)!, i }));
  return `${heading('ARSENAL DE BATALHA', 'Seu Deck', 'De 1 a 20 cartas, até 5 cópias de cada.')}<div class="deck-summary"><b>${c.deck.length} / 20 cartas</b><span>${all.length} cartas da sua classe</span></div>
  <section class="panel"><h2>Cartas equipadas</h2><div class="card-list">${equipped.map(({ card, i }) => `<div class="card-row"><div><b>${esc(card.name)}</b><small>Nv. ${card.level} · ${card.mana} Mana · ${esc(card.effect)}</small></div><button class="remove-btn" data-remove="${i}">Remover</button></div>`).join('') || '<p class="muted">Deck vazio. No nível 0 você já pode equipar as cartas iniciais.</p>'}</div></section>
  <section class="panel"><h2>Biblioteca de cartas</h2><div class="card-list">${all.map((x) => { const n = c.deck.filter((id) => id === x.id).length, locked = x.level > c.level; return `<div class="card-row ${locked ? 'locked' : ''}"><div><b>${esc(x.name)}</b><small>Nv. ${x.level} · ${x.mana} Mana · ${esc(x.effect)}</small></div><button class="add-btn" data-add="${x.id}" ${off(locked || n >= 5 || c.deck.length >= 20)}>${locked ? `Nível ${x.level}` : `+ (${n}/5)`}</button></div>`; }).join('')}</div></section>`;
}
function inventoryView(c: Character) {
  return `${heading('BOLSA INTERDIMENSIONAL', 'Inventário', 'Capacidade infinita e pilhas automáticas.')}<section class="panel"><div class="section-heading"><h2>Itens</h2><span class="tag">${fmt(c.inventory.reduce((a, x) => a + x.quantity, 0))} unidades</span></div><div class="card-list">${c.inventory.map((x) => `<div class="card-row"><div><b>${esc(x.name)} · x${x.quantity}</b><small>${esc(x.category)} · ${x.value} Ouro/unidade</small></div><div class="button-stack">${x.category === 'Fabricados' ? `<button class="add-btn" data-use="${esc(x.name)}">Usar</button>` : ''}<button class="add-btn" data-sell="${esc(x.id)}" data-qty="1">Vender 1</button><button class="add-btn" data-sell="${esc(x.id)}" data-qty="${x.quantity}">Vender tudo</button><button class="remove-btn" data-discard="${esc(x.name)}">Descartar</button></div></div>`).join('') || '<p class="muted">Sua bolsa está vazia. Cace ou trabalhe para obter itens.</p>'}</div></section>`;
}
function cityView(c: Character) {
  const here = CITIES.find((x) => x.name === c.city)!;
  return `${heading('MUNDO CONHECIDO', c.city, here.desc)}${vitals(c)}
  <section class="panel"><h2>Serviços</h2><div class="action-grid"><button class="secondary-btn" data-action="meal">🍲 ${here.tavern} · ${serviceCost(c, 20)} Ouro</button><button class="secondary-btn" data-action="sleep">🛏 ${here.inn} · ${serviceCost(c, 50)} Ouro</button><button class="secondary-btn" data-page="inventario">⚖ Mercado · vender itens</button></div><p class="muted">A refeição recupera 35% de HP e 20% de Mana. A hospedaria restaura tudo.</p></section>
  <section class="panel"><h2>Oficina</h2><div class="card-list">${RECIPES.map((r) => { const ok = r.needs.every(([n, q]) => countItem(c, n) >= q) && c.gold >= r.fee; return `<div class="card-row"><div><b>${r.name}</b><small>${r.text} Requer ${r.needs.map(([n, q]) => `${q}x ${n} (${countItem(c, n)})`).join(', ')} + ${r.fee} Ouro.</small></div><button class="add-btn" data-craft="${r.name}" ${off(!ok)}>Fabricar</button></div>`; }).join('')}</div></section>
  <section class="panel"><h2>Viagens</h2><div class="city-grid">${CITIES.map((x) => { const why = x.name === c.city ? '' : travelBlock(c, x.name); return `<article class="city-card">${art(`IMG_CITY_${x.name.toUpperCase()}`, 'wide')}<div class="eyebrow">Níveis ${x.min}–${x.max}</div><h2>${x.name}</h2><p>${x.desc}</p>${x.name === c.city ? '<span class="tag">Local atual</span>' : `<button class="secondary-btn" data-travel="${x.name}" ${off(why)}>Viajar · ${TRAVEL_COST} Ouro</button><small class="muted">${why}</small>`}</article>`; }).join('')}</div></section>`;
}
function huntView(c: Character) {
  const blocked = huntBlock(c);
  return `${heading('AVENTURA E COMBATE', 'Caçar', 'Combate automático por cartas, até 50 turnos.')}${vitals(c)}${blocked ? `<p class="warning">${blocked}</p>` : ''}
  ${REGIONS.filter((r) => r.city === c.city).map((r) => `<section class="panel"><div class="section-heading"><h2>${r.name}</h2><span class="tag">Nv. ${r.min}–${r.max}</span></div><div class="monster-grid">${r.monsters.map((m) => { const locked = c.level < r.min - 1; return `<button class="secondary-btn" data-fight="${esc(m.name)}" ${off(blocked || locked)}>${m.boss ? '♛' : '⚔'} ${m.name}<small>Nv. ${m.level}${locked ? ` · libera no ${r.min - 1}` : ''}</small></button>`; }).join('')}</div></section>`).join('')}`;
}
export function workTimer(c: Character) {
  if (!c.idle) return '';
  const r = previewWork(c);
  const left = Math.max(0, c.idle.startedAt + c.idle.duration * 60_000 - Date.now());
  const next = Math.max(0, c.idle.startedAt + (r.cycles + 1) * CYCLE_MS - Date.now());
  const clock = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m ${String(s % 60).padStart(2, '0')}s`; };
  return `<p>Tempo restante: <b>${clock(left)}</b> · próximo ciclo em ${clock(next)}</p><p>Ciclos: <b>${r.cycles}/${r.total}</b> · Itens: <b>${r.items}x ${r.item}</b> · XP: <b>${r.xp}</b></p><p class="muted">Mana ${fmt(r.mana)} · HP ${fmt(r.hp)} · Eventos: ${summarizeEvents(r.events)}</p>`;
}
function workView(c: Character) {
  const tier = TIERS[c.city];
  return `${heading('PROFISSÕES E COLETA', 'Trabalhar', `Ciclos de 15 minutos, até 6 horas. Em ${c.city}: ${tier.mana} Mana, ${tier.items.join('–')} itens e ${tier.xp} XP por ciclo.`)}<section class="panel">${c.idle
    ? `<h2>Trabalhando: ${c.idle.profession} (${c.idle.city})</h2><div id="work-timer">${workTimer(c)}</div><button class="primary-btn" data-action="stop-work">Encerrar trabalho agora</button><p class="muted">Você recebe o que foi produzido nos ciclos completos.</p>`
    : `<h2>Escolha uma profissão</h2><div class="form-grid"><label>Profissão<select id="profession">${Object.entries(JOBS).map(([n, j]) => `<option value="${n}">${n} · ${j.items[c.city]}</option>`).join('')}</select></label><label>Duração<select id="duration"><option value="360">6 horas</option><option value="180">3 horas</option><option value="60">1 hora</option><option value="30">30 minutos</option><option value="15">15 minutos</option></select></label></div><button class="primary-btn" data-action="start-work">Iniciar trabalho</button>`}</section>`;
}
function guildView(c: Character) {
  if (c.guildRank === 'Sem registro') return `${heading('ORDEM DOS AVENTUREIROS', 'Guilda', 'Contratos, mérito e promoção de Rank.')}<section class="panel"><p>O registro é gratuito, em Verena, a partir do nível 1.</p><button class="primary-btn" data-action="register-guild" ${off(c.level < 1 || c.city !== 'Verena')}>Receber Placa de Aventureiro</button></section>`;
  const p = nextPromotion(c);
  const entries = board(c);
  const elsewhere = c.contracts.filter((a) => !entries.some((e) => e.contract.id === a.id));
  const all = [...entries, ...elsewhere.map((a) => ({ contract: undefined, id: a.id }))];
  return `${heading('ORDEM DOS AVENTUREIROS', 'Guilda', `Contratos ativos: ${c.contracts.length}/${contractLimit(c)}. O mural renova a cada 6 horas.`)}
  <section class="panel"><div class="inline-stats"><span>Rank <b>${c.guildRank}</b></span><span>PMG <b>${fmt(c.guildMerit)}</b></span><span>Selos <b>${c.seals}</b></span></div>${p ? `<h2>Exame para Rank ${p.rank}</h2><p class="muted">Requer nível ${p.level} e ${fmt(p.merit)} PMG. Adversário: ${p.exam}. Benefício: ${p.benefit}.</p><button class="secondary-btn" data-exam="${p.exam}" ${off(!p.ready || huntBlock(c))}>Fazer exame</button>` : '<p>Você alcançou o Rank máximo.</p>'}</section>
  ${entries.map(({ contract: x, active, done }) => `<section class="panel"><div class="section-heading"><h2>${x.name}</h2><span class="tag">Rank ${x.rank}</span></div><p>${x.kind === 'kill' ? 'Derrotar' : 'Entregar'} ${x.amount}x ${x.target}${active ? ` · <b>${progressOf(c, x.id)}/${x.amount}</b>` : ''}</p><p class="muted">${x.gold} Ouro · ${x.xp} XP · ${x.merit} PMG${x.seals ? ` · ${x.seals} Selos` : ''}</p>${done ? '<span class="tag">Concluído nesta rotação</span>' : active ? `<div class="button-stack"><button class="remove-btn" data-abandon="${x.id}">Abandonar</button><button class="add-btn" data-claim="${x.id}" ${off(progressOf(c, x.id) < x.amount)}>Entregar</button></div>` : `<button class="secondary-btn" data-accept="${x.id}" ${off(c.contracts.length >= contractLimit(c))}>Aceitar contrato</button>`}</section>`).join('') || '<section class="panel">Não há contratos para o seu Rank nesta cidade.</section>'}
  ${all.length > entries.length ? `<section class="panel"><h2>Contratos de outras cidades</h2>${elsewhere.map((a) => `<button class="remove-btn" data-abandon="${a.id}">Abandonar contrato (${a.id})</button>`).join(' ')}</section>` : ''}
  <section class="panel"><h2>Balcão de Selos</h2><div class="action-grid">${SCROLLS.map((s) => `<button class="secondary-btn" data-scroll="${s.id}" ${off(c.seals < s.cost)}>${s.name}<small>${s.label} · ${s.cost} Selos</small></button>`).join('')}</div></section>`;
}
const ACTION_LABEL: Record<string, string> = { inventario: 'Ver Inventário', cidade: 'Ir à Cidade', personagem: 'Distribuir pontos', deck: 'Editar Deck', guilda: 'Ir à Guilda' };
function modalView(c: Character | null, ui: UiState) {
  if (!ui.modal) return '';
  const wrap = (body: string) => `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true"><button class="modal-close" data-close aria-label="Fechar">×</button>${body}</section></div>`;
  if (ui.modal === 'settings') return wrap(`<h2>Ajustes</h2><label>Idioma<select disabled><option>Português (Brasil)</option></select></label><div class="action-grid">${c ? '<button class="secondary-btn" data-action="backup">Exportar backup</button>' : ''}<label class="secondary-btn file-btn">Importar backup<input type="file" id="import-save" accept=".json,application/json"></label></div>${c ? '<button class="danger-btn" data-action="reset">Apagar personagem local</button>' : ''}`);
  if (!c) return '';
  if (ui.modal === 'wallet') return wrap(`<h2>Carteira</h2><h1>${fmt(c.gold)} Ouro</h1><p>Selos da Guilda: ${c.seals}</p><h3>Últimas transações</h3>${c.transactions.map((x) => `<p class="transaction">${esc(x.label)} <b class="${x.amount >= 0 ? 'positive' : 'negative'}">${x.amount >= 0 ? '+' : ''}${fmt(x.amount)}</b><small>${date(x.at)}</small></p>`).join('')}`);
  if (ui.modal === 'notices') {
    const list = c.notices.filter((n) => ui.filter === 'Todas' || n.category === ui.filter);
    return wrap(`<h2>Notificações</h2><div class="filter-row">${['Todas', 'Trabalho', 'Guilda & Caça', 'Personagem', 'Sistema'].map((x) => `<button data-filter="${x}" class="${ui.filter === x ? 'active' : ''}">${x}</button>`).join('')}</div><div class="button-stack"><button class="add-btn" data-action="read-all">Marcar todas como lidas</button><button class="add-btn" data-action="clear-read">Limpar lidas</button></div>${list.map((n) => `<article class="notice p${n.priority} ${n.read ? 'read' : ''}"><span>${esc(t(n.key, n.params))}</span><small>${date(n.at)}</small><div class="button-stack">${n.read ? '' : `<button class="add-btn" data-read="${n.id}">Marcar lida</button>`}${n.action ? `<button class="add-btn" data-goto="${n.action}" data-notice="${n.id}">${ACTION_LABEL[n.action]}</button>` : ''}</div></article>`).join('') || '<p class="muted">Nenhuma notificação.</p>'}`);
  }
  return wrap(`<h2>Relatório de combate</h2>${ui.report.summary.map((x) => `<p><b>${esc(x)}</b></p>`).join('')}<div class="combat-log">${ui.report.log.map((x) => `<p>${esc(x)}</p>`).join('')}</div><button class="primary-btn" data-close>Continuar</button>`);
}
export function page(c: Character | null, ui: UiState) {
  const views: Record<string, (c: Character) => string> = { personagem: characterView, deck: deckView, inventario: inventoryView, cidade: cityView, cacar: huntView, trabalhar: workView, guilda: guildView };
  const nav = (cls: string) => NAV.map(([id, ic, l]) => `<button class="${cls} ${ui.page === id ? 'active' : ''}" data-page="${id}" ${off(!c)}><span>${ic}</span><small>${l}</small></button>`).join('');
  return `${topbar(c, ui)}<div class="layout"><nav class="sidebar">${nav('nav-item')}</nav><main class="content">${c ? (views[ui.page] ?? characterView)(c) : createView()}<footer>BRAVE ISEKAI RPG · ${VERSION} · Progresso salvo neste navegador</footer></main></div><nav class="mobile-nav">${nav('')}</nav>${ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : ''}${modalView(c, ui)}`;
}
