import type { Card, Character, GameClass, GoddessBonus, Lineage } from '../core/types';
import { CITIES, CLASS_LABELS, GODDESS, RECIPES, TRAVEL_COST, CARD_BY_ID, attributeCap, countItem, emptyStats, isUsable, rankTitle, getCardsForClass, serviceCost, shortGold, slug, travelBlock, xpToNext } from '../core/rules';
import { REGIONS, findMonster } from '../core/monsters';
import { huntBlock, type Frame, type Outcome, type Side } from '../core/combat';
import { parseEffect } from '../core/effects';
import { JOBS, TIERS, CYCLE_MS, previewWork, summarizeEvents } from '../core/work';
import { SCROLLS, board, categoryOf, contractById, contractLimit, nextPromotion, progressOf, refreshFee } from '../core/guild';
import { LANGUAGES, LANGUAGE_LABELS, getLanguage, locale, t } from '../core/i18n';
import { VERSION } from '../core/version';
import { YEAR_MS, deathAt, heirBenefits, maxAge, pendingAncestor, warningAges } from '../core/lineage';
import { ART_READY } from '../data/art';
import { cardId, itemId, jobId, monsterId } from '../data/art-slots';
import { icon } from './icons';

export interface Replay { monster: string; avatar: string; summary: string[]; outcome: Outcome; frames: Frame[]; start: [Side, Side]; step: number; fast: boolean; }
export interface UiState { lineage: Lineage; page: string; dark: boolean; toast: string; modal: string; filter: string; deckFilter: string; replay?: Replay; }
export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const fmt = (n: number) => Math.floor(n).toLocaleString(locale());
const date = (n: number) => new Date(n).toLocaleString(locale());
const off = (reason: unknown) => (reason ? 'disabled' : '');
const pct = (v: number, max: number) => Math.max(0, Math.min(100, (100 * v) / (max || 1)));

export const AVATARS = [
  { id: 'avatar_01', label: 'Aventureiro', image: 'IMG_AVATAR_GALLERY_M01' },
  { id: 'avatar_02', label: 'Aventureira', image: 'IMG_AVATAR_GALLERY_F01' },
  { id: 'avatar_03', label: 'Andarilho', image: 'IMG_AVATAR_GALLERY_N01' },
];
const avatarOf = (id: string) => AVATARS.find((a) => a.id === id) ?? AVATARS[0];
export const monsterArt = monsterId;
/** Espaço de arte: mostra o .webp quando entregue; antes disso, um quadro colorido com o ID. */
function art(id: string, glyph: string, cls = '') {
  const img = ART_READY.includes(id) ? `<img src="/art/${id}.webp" alt="" loading="lazy">` : `${icon(glyph, 'art-glyph')}<small>${id.replace(/_/g, '_<wbr>')}</small>`;
  return `<div class="art ${cls}">${img}</div>`;
}
const CLASS_INFO: Record<GameClass, { glyph: string; text: string }> = {
  magical: { glyph: 'spark', text: 'Magias poderosas e barreiras arcanas.' },
  physical: { glyph: 'sword', text: 'Golpes, posturas e defesa pesada.' },
  blessed: { glyph: 'heart', text: 'Cura, bênçãos e suporte.' },
  renegade: { glyph: 'skull', text: 'Maldições, sangramento e veneno.' },
};
const GODDESS_GLYPH: Record<GoddessBonus, string> = { wealth: 'coin', divine_power: 'swords', worker: 'leaf' };

type CardKind = 'attack' | 'defense' | 'heal' | 'support';
const KINDS: Record<CardKind, { label: string; glyph: string }> = { attack: { label: 'Ataque', glyph: 'sword' }, defense: { label: 'Defesa', glyph: 'shield' }, heal: { label: 'Cura', glyph: 'heart' }, support: { label: 'Efeito', glyph: 'spark' } };
export function cardKind(card: Card): CardKind {
  const e = parseEffect(card);
  if (e.shield) return e.damage && !/Bloqueia|Concede|Absorve/.test(card.effect) ? 'attack' : 'defense';
  if (e.damage || e.dot) return 'attack';
  if (e.heal) return 'heal';
  return e.dodge ? 'defense' : 'support';
}
function gameCard(card: Card, footer: string, cls = '') {
  const kind = cardKind(card);
  return `<article class="tcg ${kind} ${cls}"><header><span class="cost" title="Custo de Mana">${card.mana}</span><span class="lvl">Nv. ${card.level}</span></header>${art(cardId(card.id), KINDS[kind].glyph, 'tcg-art')}<b>${esc(card.name)}</b><em>${KINDS[kind].label}</em><p>${esc(card.effect)}</p>${footer ? `<footer>${footer}</footer>` : ''}</article>`;
}

const NAV = [['personagem', 'hero', 'Herói'], ['deck', 'cards', 'Deck'], ['inventario', 'bag', 'Bolsa'], ['cidade', 'city', 'Cidade'], ['cacar', 'swords', 'Caçar'], ['trabalhar', 'leaf', 'Trabalho'], ['guilda', 'flag', 'Guilda']];

function bar(kind: 'hp' | 'mp' | 'xp', value: number, max: number) {
  const label = { hp: 'HP', mp: 'MP', xp: 'XP' }[kind];
  return `<div class="bar ${kind}"><span>${label}</span><div><i style="width:${kind === 'xp' && !max ? 100 : pct(value, max)}%"></i><b>${max ? `${fmt(value)} / ${fmt(max)}` : 'Nível máximo'}</b></div></div>`;
}
const vitals = (c: Character) => `<section class="vitals">${bar('hp', c.hp, c.maxHp)}${bar('mp', c.mana, c.maxMana)}${bar('xp', c.xp, c.level >= 100 ? 0 : xpToNext(c.level))}</section>`;

function topbar(c: Character | null, ui: UiState) {
  const unread = c?.notices.filter((n) => !n.read) ?? [];
  return `<header class="topbar"><button class="brand" data-page="personagem"><span class="brand-mark">${ART_READY.includes('IMG_UI_BRAND_EMBLEM') ? '<img src="/art/IMG_UI_BRAND_EMBLEM.webp" alt="">' : icon('spark')}</span><span><b>Brave Isekai</b><small>${VERSION}</small></span></button><div class="top-actions">
  ${c ? `<button class="wallet" data-modal="wallet" aria-label="Carteira">${icon('coin')}<b>${shortGold(c.gold)}</b></button><button class="icon-btn ${unread.some((n) => n.priority === 3) ? 'alert' : ''}" data-modal="notices" aria-label="Notificações">${icon('bell')}${unread.length ? `<sup>${unread.length > 99 ? '99+' : unread.length}</sup>` : ''}</button>` : ''}
  <button class="icon-btn" data-action="theme" aria-label="Alternar tema">${icon(ui.dark ? 'sun' : 'moon')}</button><button class="icon-btn" data-modal="settings" aria-label="Ajustes">${icon('gear')}</button></div></header>`;
}
const banner = (artId: string, kicker: string, title: string, text: string, glyph: string, cls = '') => `<section class="banner ${cls}">${backdrop(artId)}${icon(glyph, 'banner-glyph')}<span class="kicker">${kicker}</span><h1>${title}</h1><p>${text}</p></section>`;
/** Imagem de fundo de banner; sem a arte, só a etiqueta com o ID. */
function backdrop(id: string) {
  return ART_READY.includes(id) ? `<img class="backdrop-art" src="/art/${id}.webp" alt="">` : `<small class="art-tag">${id}</small>`;
}
const panel = (title: string, body: string, tag = '', cls = '') => `<section class="panel ${cls}"><div class="panel-head"><h2>${title}</h2>${tag ? `<span class="tag">${tag}</span>` : ''}</div>${body}</section>`;

function heroBook(l: Lineage) {
  if (!l.heroes.length) return '';
  return panel('Livro dos Heróis', `<div class="list">${l.heroes.map((h) => `<div class="line"><span class="medal">${icon('crown')}</span><div><b>${esc(h.name)}${h.title ? ` · ${esc(h.title)}` : ''}</b><small>${esc(CLASS_LABELS[h.gameClass] ?? '')} · Nível ${h.level} · ${h.rank === 'Sem registro' ? 'Sem Guilda' : `Rank ${h.rank}`} · viveu ${h.age} anos · ${date(h.diedAt)}</small></div></div>`).join('')}</div>`, `${l.heroes.length}`);
}
function createView(l: Lineage) {
  const ancestor = pendingAncestor(l);
  const intro = ancestor
    ? `${banner('IMG_BANNER_MEMORIAL', 'O fim de uma vida', `${esc(ancestor.name)} partiu`, `A velhice chegou aos ${ancestor.age} anos. No Templo da Deusa, uma nova geração desperta.`, 'moon', 'big memorial')}`
    : banner('IMG_BANNER_SUMMON', 'Uma nova vida em outro mundo', 'Você foi invocado!', 'A Deusa aguarda. Escolha quem você será neste mundo.', 'spark', 'big');
  return `${intro}
  <form id="create-form">
  ${ancestor ? panel('Linhagem', `<label class="check"><input type="checkbox" name="heir" checked> Criar um sucessor de ${esc(ancestor.name)}</label><ul class="benefits">${heirBenefits(ancestor).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="hint">Sem marcar, o novo personagem começa sem herança.</p>`) : ''}
  ${panel('1. Quem é você?', `<div class="form-grid"><label>Nome<input name="name" maxlength="24" required placeholder="Como deseja ser chamado?"></label><label>Sexo<select name="sex"><option>Masculino</option><option>Feminino</option><option>Outros</option></select></label></div><div class="pick-grid three">${AVATARS.map((a, i) => `<label class="pick"><input type="radio" name="avatar" value="${a.id}" ${i ? '' : 'checked'}>${art(a.image, 'hero', 'portrait')}<b>${a.label}</b></label>`).join('')}</div>`)}
  ${panel('2. Escolha sua classe', `<div class="pick-grid four">${(Object.keys(CLASS_LABELS) as GameClass[]).map((c, i) => `<label class="pick class-${c}"><input type="radio" name="gameClass" value="${c}" ${i ? '' : 'checked'}>${art(`IMG_CLASS_${c.toUpperCase()}`, CLASS_INFO[c].glyph, 'square')}<b>${CLASS_LABELS[c]}</b><small>${CLASS_INFO[c].text}</small></label>`).join('')}</div>`)}
  ${panel('3. O Bônus da Deusa', `${art('IMG_GODDESS_PORTRAIT', 'spark', 'square goddess')}<div class="pick-grid three">${(Object.keys(GODDESS) as GoddessBonus[]).map((id, i) => `<label class="pick boon"><input type="radio" name="goddessBonus" value="${id}" ${i ? '' : 'checked'}>${art(`IMG_BOON_${id.toUpperCase()}`, GODDESS_GLYPH[id], 'thumb')}<b>${GODDESS[id].name}</b><small>${GODDESS[id].description}</small></label>`).join('')}</div>`)}
  <button class="btn primary huge" type="submit">${icon('spark')} ${ancestor ? 'Continuar a história' : 'Iniciar jornada'}</button></form>${heroBook(l)}`;
}

function lifePanel(c: Character) {
  const limit = maxAge(c.level);
  const left = limit - c.age;
  const nextBirthday = Math.max(0, c.createdAt + (c.age - 17) * YEAR_MS - Date.now());
  const days = Math.ceil(nextBirthday / 86_400_000);
  const old = c.age >= warningAges(c.level)[0];
  return panel('Tempo de vida', `<div class="meter-line life"><i style="width:${pct(c.age - 18, limit - 18)}%"></i></div><div class="stats"><span><small>Idade</small>${c.age}</span><span><small>Limite</small>${limit}</span><span><small>Aniversário em</small>${days} d</span><span><small>Fim previsto</small>${new Date(deathAt(c)).toLocaleDateString(locale())}</span></div><p class="${old ? 'warning' : 'hint'}">Cada semana real vale 1 ano. ${c.level < 100 ? 'No nível 100 o limite sobe de 90 para 120 anos.' : 'Nível máximo alcançado: limite de 120 anos.'}</p>`, `Anos restantes: ${left}`);
}
function statsPanel(c: Character) {
  const s = { ...emptyStats(), ...c.stats };
  const rows: [string, string][] = [['Lutas', fmt(s.fights)], ['Vitórias', fmt(s.wins)], ['Derrotas', fmt(s.losses)], ['Empates', fmt(s.draws)], ['Fugas', fmt(s.fled)], ['Aproveitamento', s.fights ? `${Math.round((100 * s.wins) / s.fights)}%` : '—'], ['Chefes', fmt(s.bosses)], ['Contratos', fmt(s.contracts)], ['Ciclos de trabalho', fmt(s.workCycles)], ['Itens coletados', fmt(s.itemsGathered)], ['Itens fabricados', fmt(s.crafted)], ['Ouro ganho', fmt(s.goldEarned)]];
  return panel('Estatísticas', `<div class="stats">${rows.map(([l, x]) => `<span><small>${l}</small>${x}</span>`).join('')}</div><p class="hint">Contagem iniciada na Beta 0.6.</p>`);
}
function characterView(c: Character) {
  const attrs = [['Poder', 'power', c.power, 'swords', 'Dano de ataque e dano crítico'], ['Resistência', 'resistance', c.resistance, 'shield', 'Defesa e proteção contra críticos'], ['Sorte', 'luck', c.luck, 'star', 'Crítico, drops e fuga']] as const;
  return `<section class="hero class-${c.gameClass}">${art(avatarOf(c.avatar).image, 'hero', 'portrait')}<div class="hero-info"><span class="kicker">${CLASS_LABELS[c.gameClass]} · ${c.city}</span><h1>${esc(c.name)}</h1><p>${esc(c.sex)} · ${c.age} anos${[rankTitle(c.guildRank), c.title ?? ''].filter(Boolean).map((x) => ` · ${esc(x)}`).join('')}</p><div class="chips"><span class="chip level">Nível ${c.level}</span><span class="chip">${c.guildRank === 'Sem registro' ? 'Sem Guilda' : `Rank ${c.guildRank}`}</span><span class="chip">${icon(GODDESS_GLYPH[c.goddessBonus])}${GODDESS[c.goddessBonus].name}</span></div></div></section>${vitals(c)}
  ${c.deck.length ? '' : `<section class="panel callout"><div><b>Primeiro passo</b><p>Monte seu deck para poder caçar.</p></div><button class="btn primary" data-page="deck">Abrir Deck</button></section>`}
  ${lifePanel(c)}
  ${panel('Atributos', `<div class="attrs">${attrs.map(([n, k, v, g, d]) => `<div class="attr ${k}"><span class="medal">${icon(g)}</span><div><b>${n}</b><small>${d}</small><div class="pips"><i style="width:${pct(v, 100)}%"></i></div></div><strong>${v}</strong><button class="btn round" data-attribute="${k}" aria-label="Adicionar ponto em ${n}" ${off(c.freeAttributePoints <= 0 || v >= attributeCap(c.level))}>${icon('plus')}</button></div>`).join('')}</div><p class="hint">Limite atual por atributo: ${attributeCap(c.level)} (nível + 10, máximo 100).</p>`, `${c.freeAttributePoints} pontos livres`)}
  ${panel('Bênção e patrimônio', `<p class="hint">${GODDESS[c.goddessBonus].description}</p><div class="stats"><span><small>Ouro</small>${fmt(c.gold)}</span><span><small>PMG</small>${fmt(c.guildMerit)}</span><span><small>Selos</small>${c.seals}</span><span><small>Cartas no deck</small>${c.deck.length}/20</span></div>`)}
  ${statsPanel(c)}
  ${panel('Efeitos ativos', c.activeEffects.map((e) => `<p class="effect">${icon('spark')}<b>${esc(e.name)}</b> +${e.value} ${e.stat} <small>até ${date(e.endsAt)}</small></p>`).join('') || '<p class="hint">Nenhum efeito temporário ativo.</p>')}`;
}

function deckView(c: Character, ui: UiState) {
  const all = getCardsForClass(c.gameClass).slice().sort((a, b) => a.level - b.level || a.number - b.number);
  const filters: [string, string][] = [['livres', 'Liberadas'], ['attack', 'Ataque'], ['defense', 'Defesa'], ['heal', 'Cura'], ['support', 'Efeito'], ['todas', 'Todas']];
  const shown = all.filter((x) => (ui.deckFilter === 'todas' ? true : ui.deckFilter === 'livres' ? x.level <= c.level : cardKind(x) === ui.deckFilter));
  const unique = [...new Set(c.deck)];
  const cost = c.deck.length ? Math.round(c.deck.reduce((a, id) => a + CARD_BY_ID.get(id)!.mana, 0) / c.deck.length) : 0;
  return `${banner('IMG_BANNER_DECK', 'Arsenal de batalha', 'Seu Deck', 'De 1 a 20 cartas, com até 5 cópias de cada.', 'cards')}
  ${panel('Cartas equipadas', `<div class="meter-line"><i style="width:${c.deck.length * 5}%"></i></div><p class="hint">Custo médio: ${cost} de Mana por carta. Toque para remover uma cópia.</p><div class="equipped">${unique.map((id) => { const x = CARD_BY_ID.get(id)!; const kind = cardKind(x); return `<button class="slot ${kind}" data-remove="${c.deck.lastIndexOf(id)}">${icon(KINDS[kind].glyph)}<span>${esc(x.name)}<small>${x.mana} Mana</small></span><b>×${c.deck.filter((d) => d === id).length}</b></button>`; }).join('') || '<p class="hint">Deck vazio. No nível 0 você já pode equipar as cartas iniciais.</p>'}</div>`, `${c.deck.length}/20`)}
  <div class="tabs">${filters.map(([id, l]) => `<button data-deck-filter="${id}" class="${ui.deckFilter === id ? 'active' : ''}">${l}</button>`).join('')}</div>
  <div class="card-grid">${shown.map((x) => { const n = c.deck.filter((id) => id === x.id).length, locked = x.level > c.level; return gameCard(x, `<button class="btn small ${locked ? '' : 'primary'}" data-add="${x.id}" ${off(locked || n >= 5 || c.deck.length >= 20)}>${locked ? `${icon('lock')} Nível ${x.level}` : `Equipar ${n}/5`}</button>`, locked ? 'locked' : n ? 'owned' : ''); }).join('') || '<p class="hint">Nenhuma carta neste filtro.</p>'}</div>`;
}

const ITEM_GLYPH: Record<string, string> = { 'Coletáveis': 'leaf', 'Drops de Monstros': 'skull', Fabricados: 'drop' };
function inventoryView(c: Character) {
  return `${banner('IMG_BANNER_INVENTORY', 'Bolsa interdimensional', 'Inventário', `Itens guardados: ${fmt(c.inventory.reduce((a, x) => a + x.quantity, 0))}. Capacidade infinita.`, 'bag')}
  <div class="item-grid">${c.inventory.map((x) => `<article class="item ${slug(x.category)}">${art(itemId(x.name), ITEM_GLYPH[x.category] ?? 'bag', 'thumb')}<div><b>${esc(x.name)}</b><small>${esc(x.category)} · ${x.value} Ouro</small></div><strong>×${fmt(x.quantity)}</strong><div class="row">${x.category === 'Fabricados' && isUsable(x.name) ? `<button class="btn small primary" data-use="${esc(x.name)}">Usar</button>` : ''}<button class="btn small" data-sell="${esc(x.id)}" data-qty="1">Vender 1</button><button class="btn small" data-sell="${esc(x.id)}" data-qty="${x.quantity}">Vender tudo</button><button class="btn small ghost" data-discard="${esc(x.name)}">Descartar</button></div></article>`).join('') || panel('Bolsa vazia', '<p class="hint">Cace monstros ou trabalhe para encher sua bolsa.</p>')}</div>`;
}

function workshop(c: Character) {
  const groups = [['food', 'Mantimentos', 'drop'], ['talisman', 'Talismãs', 'spark'], ['package', 'Pacotes Comerciais', 'bag']] as const;
  return panel('Oficina', art('IMG_PLACE_WORKSHOP', 'spark', 'wide cover') + groups.map(([kind, title, glyph]) => `<h3>${title}</h3><div class="list">${RECIPES.filter((r) => r.kind === kind).map((r) => { const ok = r.needs.every(([n, q]) => countItem(c, n) >= q) && c.gold >= r.fee; return `<div class="line">${art(itemId(r.name), glyph, 'thumb')}<div><b>${r.name}</b><small>${r.text} ${r.needs.map(([n, q]) => `${n} ${countItem(c, n)}/${q}`).join(' · ')} · ${r.fee} Ouro</small></div><button class="btn small primary" data-craft="${r.name}" ${off(!ok)}>Fabricar</button></div>`; }).join('')}</div>`).join(''));
}
function cityView(c: Character) {
  const here = CITIES.find((x) => x.name === c.city)!;
  const service = (artId: string, glyph: string, title: string, text: string, attr: string) => `<button class="service" ${attr}>${art(artId, glyph, 'wide place')}<b>${title}</b><small>${text}</small></button>`;
  return `<section class="scene city-${c.city.toLowerCase()}">${art(`IMG_CITY_${c.city.toUpperCase()}`, 'city', 'wide')}<div><span class="kicker">Você está em</span><h1>${c.city}</h1><p>${here.desc}</p></div></section>${vitals(c)}
  <div class="services">${service(`IMG_PLACE_TAVERN_${c.city.toUpperCase()}`, 'drop', here.tavern, `Refeição · ${serviceCost(c, 20)} Ouro · +35% HP e +20% Mana`, 'data-action="meal"')}${service(`IMG_PLACE_INN_${c.city.toUpperCase()}`, 'moon', here.inn, `Pernoite · ${serviceCost(c, 50, true)} Ouro · restaura tudo`, 'data-action="sleep"')}${service('IMG_PLACE_MARKET', 'coin', 'Mercado', 'Venda os itens da sua bolsa', 'data-page="inventario"')}</div>
  ${workshop(c)}
  ${panel('Viagens', `<div class="travel">${CITIES.filter((x) => x.name !== c.city).map((x) => { const why = travelBlock(c, x.name); return `<article class="dest city-${x.name.toLowerCase()}">${art(`IMG_CITY_${x.name.toUpperCase()}`, 'city', 'wide')}<h3>${x.name}</h3><small>Níveis ${x.min}–${x.max}</small><button class="btn small primary" data-travel="${x.name}" ${off(why)}>${why ? `${icon('lock')} ${why}` : `Viajar · ${TRAVEL_COST} Ouro`}</button></article>`; }).join('')}</div>`)}`;
}

function huntView(c: Character) {
  const blocked = huntBlock(c);
  return `${banner('IMG_BANNER_HUNT', `Arredores de ${c.city}`, 'Caçar', 'Escolha seu alvo. A batalha de cartas é automática, com até 50 turnos.', 'swords', 'hunt')}${vitals(c)}${blocked ? `<p class="warning">${blocked}</p>` : ''}
  ${REGIONS.filter((r) => r.city === c.city).map((r) => { const locked = c.level < r.min - 1; return panel(r.name, `${art(`IMG_REGION_${r.id.toUpperCase()}`, 'swords', 'region')}<div class="monsters">${r.monsters.map((m) => `<button class="monster ${m.boss ? 'boss' : ''}" data-fight="${esc(m.name)}" ${off(blocked || locked)}>${art(monsterArt(m.name), m.boss ? 'crown' : 'skull', 'square')}<b>${m.name}</b><small>${m.boss ? 'Chefe · ' : ''}Nv. ${m.level}</small><span>${locked ? `${icon('lock')} Nível ${r.min - 1}` : `${icon('swords')} Lutar`}</span></button>`).join('')}</div>`, `Nv. ${r.min}–${r.max}`); }).join('')}`;
}

export function workTimer(c: Character) {
  if (!c.idle) return '';
  const r = previewWork(c);
  const total = c.idle.duration * 60_000;
  const left = Math.max(0, c.idle.startedAt + total - Date.now());
  const next = Math.max(0, c.idle.startedAt + (r.cycles + 1) * CYCLE_MS - Date.now());
  const clock = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  return `<div class="clock">${clock(left)}</div><div class="meter-line"><i style="width:${pct(total - left, total)}%"></i></div><p class="hint">Próximo ciclo em ${clock(next)}</p><div class="stats"><span><small>Ciclos</small>${r.cycles}/${r.total}</span><span><small>${r.item}</small>${r.items}</span><span><small>XP</small>${r.xp}</span><span><small>Mana</small>${fmt(r.mana)}</span><span><small>HP</small>${fmt(r.hp)}</span></div><p class="hint">Eventos: ${summarizeEvents(r.events)}</p>`;
}
function workView(c: Character) {
  const tier = TIERS[c.city];
  const jobs = Object.entries(JOBS);
  return `${banner('IMG_BANNER_WORK', `Profissões de ${c.city}`, 'Trabalhar', `Cada ciclo de 15 minutos custa ${tier.mana} de Mana e rende ${tier.items.join('–')} itens e ${tier.xp} XP.`, 'leaf', 'work')}${vitals(c)}
  ${c.idle ? panel(`Trabalhando: ${c.idle.profession}`, `<div id="work-timer">${workTimer(c)}</div><button class="btn primary huge" data-action="stop-work">Encerrar trabalho agora</button><p class="hint">Você recebe o que foi produzido nos ciclos completos.</p>`, c.idle.city) : panel('Escolha uma profissão', `<div class="pick-grid five">${jobs.map(([n, j], i) => `<label class="pick boon"><input type="radio" name="profession" value="${n}" ${i ? '' : 'checked'}>${art(jobId(n), 'leaf', 'thumb')}<b>${n}</b><small>${j.items[c.city]}</small></label>`).join('')}</div><label>Duração<select id="duration"><option value="360">6 horas</option><option value="180">3 horas</option><option value="60">1 hora</option><option value="30">30 minutos</option><option value="15">15 minutos</option></select></label><button class="btn primary huge" data-action="start-work">${icon('leaf')} Iniciar trabalho</button>`)}`;
}

function guildView(c: Character, ui: UiState) {
  if (c.guildRank === 'Sem registro') return `${banner('IMG_BANNER_GUILD', 'Ordem dos Aventureiros', 'Guilda', 'Contratos, mérito e promoção de Rank.', 'flag', 'guild')}${panel('Registro', `<p class="hint">Gratuito, em Verena, a partir do nível 1.</p><button class="btn primary huge" data-action="register-guild" ${off(c.level < 1 || c.city !== 'Verena')}>Receber Placa de Aventureiro</button>`)}${heroBook(ui.lineage)}`;
  const p = nextPromotion(c);
  const entries = board(c);
  const elsewhere = c.contracts.filter((a) => !entries.some((e) => e.contract.id === a.id));
  return `${banner('IMG_BANNER_GUILD', 'Ordem dos Aventureiros', 'Guilda', `Contratos ativos: ${c.contracts.length}/${contractLimit(c)}. O mural renova a cada 6 horas.`, 'flag', 'guild')}
  <section class="plate rank-${c.guildRank}"><strong>${c.guildRank}</strong>${art(`IMG_EMBLEM_RANK_${c.guildRank}`, 'flag', 'thumb')}<div><span class="kicker">Placa de Aventureiro</span><h2>${esc(c.name)}</h2><p>${fmt(c.guildMerit)} PMG · ${c.seals} Selos</p>${p ? `<div class="meter-line"><i style="width:${pct(c.guildMerit, p.merit)}%"></i></div>` : ''}</div></section>
  ${p ? panel(`Exame para Rank ${p.rank}`, `<p class="hint">Requer nível ${p.level} e ${fmt(p.merit)} PMG. Adversário: ${p.exam}. Benefício: ${p.benefit}.</p><button class="btn primary" data-exam="${p.exam}" ${off(!p.ready || huntBlock(c))}>${icon('swords')} Fazer exame</button>`) : ''}
  <div class="row"><button class="btn small" data-action="refresh-board" ${off(c.gold < refreshFee(c))}>${icon('coin')} Atualizar mural · ${refreshFee(c)} Ouro</button></div>
  <div class="quests">${entries.map(({ contract: x, active, done }) => `<article class="quest ${done ? 'done' : ''}"><header><span class="seal">${x.rank}</span><div><b>${x.name}</b><em>${categoryOf(x)}</em><small>${x.kind === 'kill' ? 'Derrotar' : 'Entregar'} ${x.amount}× ${x.target}</small></div></header>${active ? `<div class="meter-line"><i style="width:${pct(progressOf(c, x.id), x.amount)}%"></i></div><small>${progressOf(c, x.id)}/${x.amount}</small>` : ''}<div class="chips"><span class="chip">${x.gold} Ouro</span><span class="chip">${x.xp} XP</span><span class="chip">${x.merit} PMG</span>${x.seals ? `<span class="chip">${x.seals} Selos</span>` : ''}</div><div class="row">${done ? '<span class="tag">Concluído nesta rotação</span>' : active ? `<button class="btn small ghost" data-abandon="${x.id}">Abandonar</button><button class="btn small primary" data-claim="${x.id}" ${off(progressOf(c, x.id) < x.amount)}>Entregar</button>${categoryOf(x) === 'Duelo & Escolta' && progressOf(c, x.id) < x.amount ? `<button class="btn small primary" data-duel="${esc(x.target)}" ${off(huntBlock(c))}>${icon('swords')} Duelar</button>` : ''}` : `<button class="btn small primary" data-accept="${x.id}" ${off(c.contracts.length >= contractLimit(c))}>Aceitar</button>`}</div></article>`).join('') || panel('Mural vazio', '<p class="hint">Não há contratos para o seu Rank nesta cidade.</p>')}</div>
  ${elsewhere.length ? panel('Contratos de outras cidades', elsewhere.map((a) => `<div class="line"><div><b>${contractById(a.id).name}</b><small>${contractById(a.id).city} · ${progressOf(c, a.id)}/${contractById(a.id).amount}</small></div><button class="btn small ghost" data-abandon="${a.id}">Abandonar</button></div>`).join('')) : ''}
  ${panel('Balcão de Selos', `<div class="services">${SCROLLS.map((s) => `<button class="service" data-scroll="${s.id}" ${off(c.seals < s.cost)}>${art(itemId(s.name), 'spark', 'thumb')}<b>${s.name}</b><small>${s.label} · ${s.cost} Selos</small></button>`).join('')}</div>`, `${c.seals} Selos`)}
  ${heroBook(ui.lineage)}`;
}

/** Arena da luta no passo atual da reprodução. */
export function arena(r: Replay) {
  const frame = r.frames[r.step - 1];
  const before = r.frames[r.step - 2];
  const done = r.step >= r.frames.length;
  const fighter = (i: 0 | 1, image: string, glyph: string) => {
    const s = r.start[i];
    const hp = frame ? frame.hp[i] : s.hp;
    const delta = frame ? hp - (before ? before.hp[i] : s.hp) : 0;
    const acting = frame && (frame.side === 'player' ? 0 : 1) === i;
    return `<div class="fighter ${acting ? 'acting' : ''} ${delta < 0 ? 'hit' : ''}">${art(image, glyph, 'portrait')}${delta ? `<span class="float ${delta < 0 ? 'neg' : 'pos'}">${delta > 0 ? '+' : ''}${fmt(delta)}</span>` : ''}<b>${esc(s.name)}</b>${bar('hp', hp, s.maxHp)}${bar('mp', frame ? frame.mana[i] : s.mana, s.maxMana)}</div>`;
  };
  const card = frame?.card ? CARD_BY_ID.get(frame.card) : undefined;
  const title = { victory: 'Vitória!', defeat: 'Derrota', draw: 'Empate', fled: 'Fuga!' }[r.outcome];
  return `<div class="turn">Turno ${frame?.turn ?? 0}</div><div class="versus">${fighter(0, avatarOf(r.avatar).image, 'hero')}<span class="vs">VS</span>${fighter(1, monsterArt(r.monster), findMonster(r.monster).monster.boss ? 'crown' : 'skull')}</div>
  <div class="play ${frame?.side ?? ''}">${done ? `<div class="result ${r.outcome}">${art(`IMG_RESULT_${r.outcome.toUpperCase()}`, 'swords', 'wide cover')}<h2>${title}</h2>${r.summary.map((x) => `<p>${esc(x)}</p>`).join('')}</div>` : card ? gameCard(card, '', 'played') : frame ? '' : art('IMG_CARD_BACK', 'spark', 'card-back')}</div>
  <p class="narration">${frame ? esc(frame.text) : 'A batalha vai começar...'}</p>
  ${done ? `<details><summary>Registro completo</summary><div class="log">${r.frames.map((f) => `<p>${esc(f.text)}</p>`).join('')}</div></details><button class="btn primary huge" data-close>Continuar</button>` : `<div class="row center"><button class="btn small" data-replay="speed">${r.fast ? 'Velocidade 2×' : 'Velocidade 1×'}</button><button class="btn small primary" data-replay="skip">Pular</button></div>`}`;
}

const ACTION_LABEL: Record<string, string> = { inventario: 'Ver Bolsa', cidade: 'Ir à Cidade', personagem: 'Distribuir pontos', deck: 'Editar Deck', guilda: 'Ir à Guilda', ajustes: 'Abrir Ajustes' };
function modalView(c: Character | null, ui: UiState) {
  if (!ui.modal) return '';
  const wrap = (body: string, cls = '') => `<div class="backdrop"><section class="modal ${cls}" role="dialog" aria-modal="true"><button class="modal-close" data-close aria-label="Fechar">×</button>${body}</section></div>`;
  if (ui.modal === 'settings') return wrap(`<h2>Ajustes</h2><label>Idioma<select id="language-select">${LANGUAGES.map((l) => `<option value="${l}" ${l === getLanguage() ? 'selected' : ''}>${LANGUAGE_LABELS[l]}</option>`).join('')}</select></label><div class="row">${c ? '<button class="btn" data-action="backup">Exportar backup</button>' : ''}<label class="btn file-btn">Importar backup<input type="file" id="import-save" accept=".json,application/json"></label></div>${c ? '<button class="btn ghost danger" data-action="reset">Apagar personagem</button>' : ''}`);
  if (!c) return '';
  if (ui.modal === 'wallet') return wrap(`<h2>Carteira</h2><div class="purse">${icon('coin')}<strong>${fmt(c.gold)}</strong><small>Ouro · ${c.seals} Selos da Guilda</small></div><h3>Últimas transações</h3>${c.transactions.map((x) => `<div class="line"><div><b>${esc(x.label)}</b><small>${date(x.at)}</small></div><strong class="${x.amount >= 0 ? 'positive' : 'negative'}">${x.amount >= 0 ? '+' : ''}${fmt(x.amount)}</strong></div>`).join('')}`);
  if (ui.modal === 'notices') {
    const list = c.notices.filter((n) => ui.filter === 'Todas' || n.category === ui.filter);
    return wrap(`<h2>Notificações</h2><div class="tabs">${['Todas', 'Trabalho', 'Guilda & Caça', 'Personagem', 'Sistema'].map((x) => `<button data-filter="${x}" class="${ui.filter === x ? 'active' : ''}">${x}</button>`).join('')}</div><div class="row"><button class="btn small" data-action="read-all">Marcar todas como lidas</button><button class="btn small ghost" data-action="clear-read">Limpar lidas</button></div>${list.map((n) => `<article class="notice p${n.priority} ${n.read ? 'read' : ''}"><p>${esc(t(n.key, n.params))}</p>${n.key.startsWith('work.') ? `<details><summary>Ver resumo</summary><p>${esc(t('work.details', n.params))}</p></details>` : ''}<small>${date(n.at)}</small><div class="row">${n.read ? '' : `<button class="btn small ghost" data-read="${n.id}">Marcar lida</button>`}${n.action ? `<button class="btn small primary" data-goto="${n.action}" data-notice="${n.id}">${ACTION_LABEL[n.action]}</button>` : ''}</div></article>`).join('') || '<p class="hint">Nenhuma notificação.</p>'}`, 'drawer');
  }
  return ui.replay ? wrap(`<div id="arena">${arena(ui.replay)}</div>`, 'battle') : '';
}

export function page(c: Character | null, ui: UiState) {
  const views: Record<string, (c: Character, ui: UiState) => string> = { personagem: characterView, deck: deckView, inventario: inventoryView, cidade: cityView, cacar: huntView, trabalhar: workView, guilda: guildView };
  const nav = NAV.map(([id, g, l]) => `<button class="${ui.page === id ? 'active' : ''}" data-page="${id}">${icon(g)}<span>${l}</span></button>`).join('');
  return `${topbar(c, ui)}<div class="layout ${c ? '' : 'solo'}">${c ? `<nav class="nav">${nav}</nav>` : ''}<main class="content">${c ? (views[ui.page] ?? characterView)(c, ui) : createView(ui.lineage)}<footer>Brave Isekai RPG · ${VERSION} · Progresso salvo neste navegador</footer></main></div>${ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : ''}${modalView(c, ui)}`;
}
