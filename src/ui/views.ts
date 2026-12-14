import type { Card, Character, City, GameClass, GoddessBonus, Lineage, NoticeCategory } from '../core/types';
import { CITIES, RECIPES, TRAVEL_COST, CARD_BY_ID, attributeCap, countItem, effectBonus, emptyStats, isUsable, rankTitle, getCardsForClass, serviceCost, shortGold, travelBlock, xpToNext } from '../core/rules';
import { REGIONS, findMonsterById } from '../core/monsters';
import { cardEffectText, cardName, cityDesc, cityInn, cityTavern, classLabel, contractCategoryLabel, contractName, effectName, elementName, eventName, eventNarrative, goddessDescription, goddessName, heirDisplayTitle, itemCategoryLabel, itemName, monsterName, noticeText, professionName, regionName, resolveParams, scrollLabel, skinLore, skinMissionText, skinMissionTitle, skinName, skinTag, speciesName, statLabel, targetName, waifuDescription, waifuIntervention, waifuLore, waifuName, waifuPassive, waifuRole, waifuTitle, waifuUnlock } from '../core/data-names';
import { WAIFUS, affinityOf, affinityProgress, isWaifuUnlocked } from '../core/waifus';
import { isSkinMissionAccepted, isSkinUnlocked, missionForSkin, missionsOfWaifu, skinArtId, skinMissionProgress, skinsOf, waifuSkinArtId, waifuSkinOf } from '../core/skins';
import { bossCooldownLeft, buildMonster, cardValues, fightStats, formatCooldown, goldReward, huntBlock, makeFighter, playerFighter, scoutMonsterDeck, xpReward, type CardValueLine, type Frame, type Outcome, type Side } from '../core/combat';
import { MONSTER_CARD_BY_ID, accessibleMonsterCards, nextLockedMonsterCards } from '../core/monster-cards';
import { BATTLE_POSTURES, battlePostureOf, elementWeakness } from '../core/preparation';
import { parseEffect } from '../core/effects';
import { JOBS, TIERS, CYCLE_MS, endWorkPreview, eventChoices, eventLine, manaUnit, previewWork, type WorkEventChoices } from '../core/work';
import { CLONE_COSTS, CLONE_DURATION_MS, CLONE_PREP_MS, cloneBlock, cloneLeft, clonePreparingLeft } from '../core/clone';
import { fightStartBlock, isContinuousFightTarget, previewFight } from '../core/fightIdle';
import type { WorkPosture } from '../core/types';
import { RANKS, SCROLLS, board, categoryOf, contractById, contractLimit, nextPromotion, progressOf, refreshFee, type Contract } from '../core/guild';
import { LANGUAGES, LANGUAGE_LABELS, getLanguage, locale, t } from '../core/i18n';
import { THEMES, type ThemeId } from '../core/themes';
import { GDD_REVISION, VERSION } from '../core/version';
import { YEAR_MS, deathAt, heirBenefits, maxAge, pendingAncestor, warningAges } from '../core/lineage';
import { ART_READY } from '../data/art';
import { cardId, itemId, jobId, monsterCardId, monsterId } from '../data/art-slots';
import { icon } from './icons';

/** `kind` distingue caça normal de exame/duelo (a revanche só existe na
 * caça normal); `rematch` é o bloqueio da revanche calculado na criação do
 * replay (`''` = pode lutar de novo, `'boss'` = chefe, sem botão, qualquer
 * outra string = motivo para o botão ficar desabilitado); `stats` abre a
 * tela de Estatísticas da luta. */
export interface Replay { monster: string; avatar: string; waifu?: string; waifuSkin?: string; summary: string[]; outcome: Outcome; frames: Frame[]; start: [Side, Side]; step: number; log?: boolean; kind?: 'hunt' | 'exam' | 'duel'; rematch?: string; stats?: boolean; }
/** Preparação de luta da Caçar em telas (0.6.33): o monstro, o modo e a
 * duração escolhida — a duração vive aqui (e não só no `<select>`) para a
 * confirmação e o início não dependerem do formulário já desmontado. */
/** Estado da folha de detalhes de uma carta (0.6.43). */
/** Linha de valor real já renderizada no idioma ativo, para a folha de
 * detalhes mostrar o número do contexto tocado sem recalcular (e sem
 * carregar chaves i18n no HTML). Trocar de idioma com o detalhe aberto não
 * acontece: os Ajustes ficam atrás do backdrop do detalhe. */
export interface CardDetailLine { text: string; seals?: string[]; }
export interface CardDetailState { id: string; values?: CardDetailLine[]; element?: string; }
export interface HuntPrep { monster: string; mode: 'single' | 'continuous'; duration: number; }
/** Resumo do evento de trabalho recém-resolvido (0.6.46): fotografia das
 * consequências aplicadas, montada ANTES de resolver (os valores reais de
 * `eventChoices`), para a tela "Evento resolvido" confirmar a decisão.
 * Linhas já no idioma ativo, como a folha de detalhes da carta. */
export interface WorkResolvedState { eventId: string; decisionKey: string; lines: string[]; }
export interface UiState { lineage: Lineage; page: string; theme: ThemeId; toast: string; modal: string; filter: string; deckFilter: string; deckTab?: string; replay?: Replay; /** Caçar em telas (0.6.33): a região aberta (tela 2), a preparação em andamento (tela 3) e o passo de confirmação dela. Sem nada = lista de regiões. */ huntRegion?: string; huntPrep?: HuntPrep; huntConfirm?: boolean; /** Fala da Waifu ao clicar no retrato (0.6.32, efeito de clique): mostra o balão + brilho da classe no card até a próxima ação. */ waifuSay?: { id: string; line: string }; /** Skins das Waifus (GDD 0.6.36): o detalhe aberto na aba Companheira (`waifuDetail`), a skin em pré-visualização no detalhe (sem nada = a equipada) e a aba da Guilda (`board` = quadro de contratos, `people` = Pessoas na Guilda). */ waifuDetail?: string; waifuSkinPreview?: string; guildTab?: 'board' | 'people'; /** Folha de detalhes da carta (0.6.43): carta aberta ao tocar em qualquer variante (A batalha, B lista do Deck, C preparação), com os valores reais do contexto em que foi tocada (base no Deck, contextual+selo na preparação/arena). Vive fora de `modal` para abrir sobre a arena sem fechar a luta — a reprodução pausa enquanto ela está aberta (`playReplay`, como log/estatísticas). */ cardDetail?: CardDetailState; /** Trabalho em telas (0.6.46, v3 aprovada pelo Pablo): a tela aberta dentro do Trabalho — sem nada = tela principal; evento pendente interrompe para a tela de decisão e `workResolved` mostra o resumo antes de voltar. */ workScreen?: 'details' | 'end'; workResolved?: WorkResolvedState; }
export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const fmt = (n: number) => Math.floor(n).toLocaleString(locale());
const date = (n: number) => new Date(n).toLocaleString(locale());
const off = (reason: unknown) => (reason ? 'disabled' : '');
const pct = (v: number, max: number) => Math.max(0, Math.min(100, (100 * v) / (max || 1)));

export const AVATARS = [
  { id: 'avatar_01', image: 'IMG_AVATAR_GALLERY_M01' },
  { id: 'avatar_02', image: 'IMG_AVATAR_GALLERY_F01' },
  { id: 'avatar_03', image: 'IMG_AVATAR_GALLERY_N01' },
  { id: 'avatar_07', image: 'IMG_AVATAR_GALLERY_M03' },
  { id: 'avatar_08', image: 'IMG_AVATAR_GALLERY_F03' },
  { id: 'avatar_09', image: 'IMG_AVATAR_GALLERY_N03' },
];
const AVATAR_LABEL: Record<string, string> = { avatar_01: 'ui.avatar.avatar_01', avatar_02: 'ui.avatar.avatar_02', avatar_03: 'ui.avatar.avatar_03', avatar_07: 'ui.avatar.avatar_07', avatar_08: 'ui.avatar.avatar_08', avatar_09: 'ui.avatar.avatar_09' };
/** Carta de lore de cada avatar da criação: título e 2 parágrafos (a vida no nosso mundo antes de renascer em Eloria). */
const AVATAR_CARD: Record<string, { title: string; p1: string; p2: string }> = {
  avatar_01: { title: 'ui.avatar.avatar_01.title', p1: 'ui.avatar.avatar_01.lore.p1', p2: 'ui.avatar.avatar_01.lore.p2' },
  avatar_02: { title: 'ui.avatar.avatar_02.title', p1: 'ui.avatar.avatar_02.lore.p1', p2: 'ui.avatar.avatar_02.lore.p2' },
  avatar_03: { title: 'ui.avatar.avatar_03.title', p1: 'ui.avatar.avatar_03.lore.p1', p2: 'ui.avatar.avatar_03.lore.p2' },
  avatar_07: { title: 'ui.avatar.avatar_07.title', p1: 'ui.avatar.avatar_07.lore.p1', p2: 'ui.avatar.avatar_07.lore.p2' },
  avatar_08: { title: 'ui.avatar.avatar_08.title', p1: 'ui.avatar.avatar_08.lore.p1', p2: 'ui.avatar.avatar_08.lore.p2' },
  avatar_09: { title: 'ui.avatar.avatar_09.title', p1: 'ui.avatar.avatar_09.lore.p1', p2: 'ui.avatar.avatar_09.lore.p2' },
};
/** Sexo guardado no save é o valor canônico em PT; a exibição traduz via chave. */
const SEX_LABEL: Record<Character['sex'], string> = { Masculino: 'ui.create.sex.male', Feminino: 'ui.create.sex.female', Outros: 'ui.create.sex.other' };
const avatarOf = (id: string) => AVATARS.find((a) => a.id === id) ?? AVATARS[0];
export const monsterArt = monsterId;
/** Espaço de arte: mostra o .webp quando entregue; antes disso, um quadro colorido com o ID (a carta jogada na batalha esconde o ID e mostra só o ícone). */
function art(id: string, glyph: string, cls = '', showId = true) {
  const img = ART_READY.includes(id) ? `<img src="/art/${id}.webp" alt="" loading="lazy">` : `${icon(glyph, 'art-glyph')}${showId ? `<small>${id.replace(/_/g, '_<wbr>')}</small>` : ''}`;
  return `<div class="art ${cls}">${img}</div>`;
}
const CLASS_INFO: Record<GameClass, { glyph: string; key: string }> = {
  magical: { glyph: 'spark', key: 'ui.classinfo.magical' },
  physical: { glyph: 'sword', key: 'ui.classinfo.physical' },
  blessed: { glyph: 'heart', key: 'ui.classinfo.blessed' },
  renegade: { glyph: 'skull', key: 'ui.classinfo.renegade' },
};
const GODDESS_GLYPH: Record<GoddessBonus, string> = { wealth: 'coin', divine_power: 'swords', worker: 'leaf' };

type CardKind = 'attack' | 'defense' | 'heal' | 'support';
const KINDS: Record<CardKind, { key: string; glyph: string }> = { attack: { key: 'ui.cardkind.attack', glyph: 'sword' }, defense: { key: 'ui.cardkind.defense', glyph: 'shield' }, heal: { key: 'ui.cardkind.heal', glyph: 'heart' }, support: { key: 'ui.cardkind.support', glyph: 'spark' } };
export function cardKind(card: Card): CardKind {
  const e = parseEffect(card);
  if (e.shield) return e.damage && !/Bloqueia|Concede|Absorve/.test(card.effect) ? 'attack' : 'defense';
  if (e.damage || e.dot) return 'attack';
  if (e.heal) return 'heal';
  return e.dodge ? 'defense' : 'support';
}
/** Valores reais da carta (regra do Pablo, GDD 0.6.41): o número contextual
 * final em primeiro plano, com selo do modificador. Números formatados no
 * locale ativo. Desde os 3 layouts simples (0.6.43) a frente da carta
 * mostra só a linha principal; as demais e a fórmula moram na folha de
 * detalhes que abre ao tocar na carta. */
export function cardDetailLines(lines: CardValueLine[] | undefined): CardDetailLine[] {
  const params = (p: CardValueLine['params']) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === 'number' ? v.toLocaleString(locale()) : v]));
  return (lines ?? []).map((l) => ({ text: t(l.key, params(l.params)), seals: (l.seals ?? []).map((seal) => t(seal.key, params(seal.params))) }));
}
function detailValueLines(lines: CardDetailLine[] | undefined): string {
  if (!lines?.length) return '';
  return lines.map((l) => `<span class="card-value">${esc(l.text)}${(l.seals ?? []).map((seal) => `<small class="card-value-seal">${esc(seal)}</small>`).join('')}</span>`).join('');
}
function cardValueLines(lines: CardValueLine[] | undefined): string {
  return detailValueLines(cardDetailLines(lines));
}
/** Tipo do guia de cartas (0.6.42): Ataque/Magia/Barreira/Cura/Suporte,
 * derivados do `kind` + classe — ataque de carta Mágica é Magia, defesa é
 * Barreira. Sem inventar classe nem elemento (só monstros têm elemento; a
 * carta mostra o elemento dela, ou o herdado do monstro, como sempre). */
export type CardType = 'attack' | 'magic' | 'barrier' | 'heal' | 'support';
const CARD_TYPES: Record<CardType, { key: string; glyph: string }> = {
  attack: { key: 'ui.cardtype.attack', glyph: 'sword' },
  magic: { key: 'ui.cardtype.magic', glyph: 'spark' },
  barrier: { key: 'ui.cardtype.barrier', glyph: 'shield' },
  heal: { key: 'ui.cardtype.heal', glyph: 'plus' },
  support: { key: 'ui.cardtype.support', glyph: 'spark' },
};
export function cardType(card: Card): CardType {
  const kind = cardKind(card);
  if (kind === 'defense') return 'barrier';
  if (kind === 'heal') return 'heal';
  if (kind === 'support') return 'support';
  return card.class === 'magical' ? 'magic' : 'attack';
}
/** Os 3 layouts simples de carta (0.6.43, protótipo v5 aprovado pelo
 * Pablo depois que a moldura ornamentada da 0.6.42 deformou no teste ao
 * vivo — textos de tamanhos variados cresciam cada carta de um jeito).
 * Um componente só, três variantes, mesmos dados e cores de tipo:
 *  - `battle` (A, arte cheia): batalhas — cartas do turno lado a lado na
 *    arena e faixa de últimas cartas (`mini`);
 *  - `list` (B, linha horizontal): montar o Deck junto com os filtros,
 *    com a ação (Equipar/contagem/cadeado) na ponta da linha;
 *  - `frame` (C, moldura simples): preparação — kit do monstro.
 * Regras em todas: nome COMPLETO sempre (quebra em duas linhas, nunca
 * trunca — pior caso ES, 28 caracteres), alturas fixas/iguais por
 * variante para nada deformar, valor real principal visível na frente
 * (fonte única `cardValues()`) e o resto — texto completo, todas as
 * linhas de valor e a fórmula — na folha de detalhes ao tocar na carta
 * (`data-card-detail`, estado `ui.cardDetail`; o botão "?" da 0.6.42
 * saiu). Só a ilustração é imagem; nome/valores são da interface porque
 * mudam com o herói e trocam nos 3 idiomas. Waifus NÃO usam carta: são
 * NPCs, apresentação de companheira inalterada. */
export type CardVariant = 'battle' | 'list' | 'frame';
function gameCard(card: Card, footer: string, cls = '', hideArtId = false, opts: { values?: CardValueLine[]; element?: string; variant?: CardVariant; mini?: boolean } = {}) {
  const kind = cardKind(card);
  const type = cardType(card);
  const variant = opts.variant ?? 'frame';
  // Elemento da carta (Opção 2, Fase 3): mostra o nome do elemento ao lado
  // do tipo, para o jogador usar o reconhecimento do monstro; Neutro não
  // mostra nada (é o padrão e não muda o dano). Carta de monstro herda o
  // elemento do monstro (GDD 0.6.41) — quem chama passa `opts.element`.
  const el = opts.element ?? card.element;
  const element = el && el !== 'neutro' ? ` · ${elementName(el)}` : '';
  const artId = card.class === 'monster' ? monsterCardId(card.id) : cardId(card.id);
  const lines = opts.values ?? [];
  const main = cardValueLines(lines.slice(0, 1));
  const name = esc(cardName(card.id));
  const typeLabel = `${t(CARD_TYPES[type].key)}${element}`;
  const lvl = t('ui.hunt.level', { level: card.level });
  const dot = `<span class="gcard-dot">${icon(CARD_TYPES[type].glyph)}</span>`;
  // O toque abre a folha de detalhes com os valores DESTE contexto (base
  // no Deck, contextual+selo na preparação/arena): as linhas viajam no
  // atributo para o detalhe não recalcular nem perder o selo.
  const attrs = `data-card-detail="${esc(card.id)}" data-card-values="${esc(JSON.stringify(cardDetailLines(lines)))}" data-card-element="${esc(el ?? '')}" tabindex="0" role="button" aria-label="${name} — ${esc(t('ui.card.details'))}"`;
  const base = `gcard variant-${variant} ${kind} type-${type} ${opts.mini ? 'mini' : ''} ${cls}`;
  if (variant === 'battle') {
    return `<article class="${base}" ${attrs}>${art(artId, CARD_TYPES[type].glyph, 'gcard-art-full', !hideArtId)}
    <span class="gcard-chip lvl">${lvl}</span><span class="gcard-chip mana">${icon('drop')} ${card.mana}</span>
    <div class="gcard-foot">${dot}<div class="gcard-txt"><b class="gcard-name">${name}</b><small>${typeLabel}</small></div>
    <div class="gcard-val">${main}</div></div></article>`;
  }
  if (variant === 'list') {
    return `<article class="${base}" ${attrs}>${art(artId, CARD_TYPES[type].glyph, 'gcard-thumb', !hideArtId)}
    <div class="gcard-txt"><b class="gcard-name">${name}</b><small>${dot} ${typeLabel} · ${lvl}</small></div>
    <div class="gcard-nums"><span class="gcard-mana">${icon('drop')} ${card.mana}</span><span class="gcard-val">${main}</span></div>
    ${footer ? `<div class="gcard-action">${footer}</div>` : '<span class="gcard-chev" aria-hidden="true">›</span>'}</article>`;
  }
  return `<article class="${base}" ${attrs}>
    <header class="gcard-head">${dot}<b class="gcard-name">${name}</b><span class="gcard-lvl">${lvl}</span></header>
    ${art(artId, CARD_TYPES[type].glyph, 'gcard-art', !hideArtId)}
    <footer class="gcard-frame-foot"><span>${typeLabel}</span><span class="gcard-mana">${icon('drop')} ${card.mana}</span><span class="gcard-val">${main}</span></footer></article>`;
}
/** Folha de detalhes comum das cartas (0.6.43): abre ao tocar em qualquer
 * variante (A/B/C), sobre a tela atual — inclusive sobre a arena, sem
 * fechar a luta (a reprodução pausa, como no log/estatísticas). Mostra
 * arte, nome completo, tipo · nível · Mana · elemento/classe, o texto
 * completo do efeito, TODAS as linhas de valor real do contexto tocado e
 * a fórmula (o texto do efeito, que é onde a fórmula vive nos dados).
 * Fecha tocando fora, no × ou no botão Fechar. */
function cardDetailView(ui: UiState) {
  const detail = ui.cardDetail;
  if (!detail) return '';
  const card = CARD_BY_ID.get(detail.id) ?? MONSTER_CARD_BY_ID.get(detail.id);
  if (!card) return '';
  const type = cardType(card);
  const el = detail.element ?? card.element;
  const element = el && el !== 'neutro' ? elementName(el) : '';
  const cls = card.class === 'monster'
    ? (card.species ? speciesName(card.species) : '')
    : card.class === 'basic' ? t('ui.card.class_basic') : classLabel(card.class as GameClass);
  const meta = [t(CARD_TYPES[type].key), t('ui.hunt.level', { level: card.level }), `${t('ui.card.cost_mana')}: ${card.mana}`, element, cls].filter(Boolean).join(' · ');
  const artId = card.class === 'monster' ? monsterCardId(card.id) : cardId(card.id);
  const values = detailValueLines(detail.values);
  return `<div class="backdrop card-detail-backdrop" data-card-detail-backdrop="1"><section class="modal card-detail type-${type}" role="dialog" aria-modal="true" aria-label="${esc(cardName(card.id))}">
    <button class="modal-close" data-card-detail-close="1" aria-label="${t('ui.modal.close')}">×</button>
    ${art(artId, CARD_TYPES[type].glyph, 'gcard-detail-art', false)}
    <h2>${esc(cardName(card.id))}</h2><p class="card-detail-meta">${meta}</p>
    ${values ? `<div class="card-detail-values"><h3>${t('ui.card.values')}</h3>${values}</div>` : ''}
    <div class="card-detail-body"><h3>${t('ui.card.formula')}</h3><p>${esc(cardEffectText(card.id))}</p></div>
    <button class="btn primary" data-card-detail-close="1">${t('ui.modal.close')}</button></section></div>`;
}
/** Valores reais base das cartas do jogador na grade do Deck (0.6.42,
 * fechando a frente pendente da 0.6.41): atributos atuais do herói contra
 * um alvo neutro — sem postura nem vantagem elemental, que só existem na
 * preparação/arena (lá o número é o contextual final, com selo). */
function deckCardValues(c: Character, card: Card): CardValueLine[] {
  const hero = makeFighter({ name: c.name, hp: c.hp, maxHp: c.maxHp, mana: c.mana, maxMana: c.maxMana, power: c.power, resistance: c.resistance, luck: c.luck + effectBonus(c, 'luck'), deck: [] });
  const foe = makeFighter({ name: '', hp: 1000, maxHp: 1000, mana: 100, maxMana: 100, power: 0, resistance: 0, luck: 0, deck: [], element: 'neutro' });
  return cardValues(card, hero, foe);
}
const NAV: [string, string][] = [['personagem', 'hero'], ['deck', 'cards'], ['inventario', 'bag'], ['cidade', 'city'], ['cacar', 'swords'], ['trabalhar', 'leaf'], ['guilda', 'flag']];
const NAV_LABEL: Record<string, string> = { personagem: 'ui.nav.hero', deck: 'ui.nav.deck', inventario: 'ui.nav.inventory', cidade: 'ui.nav.city', cacar: 'ui.nav.hunt', trabalhar: 'ui.nav.work', guilda: 'ui.nav.guild' };

/** Barra de HP/Mana/XP. Na arena, `from` é o valor do passo anterior e a
 * barra anima do valor antigo ao novo (a arena recria o HTML a cada passo,
 * então a transição é um keyframe `barfill` com o de/para em variáveis);
 * HP ≤ 30% ganha a classe `low` (pulso vermelho). */
function bar(kind: 'hp' | 'mp' | 'xp', value: number, max: number, from?: number) {
  const label = { hp: 'HP', mp: 'MP', xp: 'XP' }[kind];
  const width = kind === 'xp' && !max ? 100 : pct(value, max);
  const fill = from === undefined ? `width:${width}%` : `--from:${pct(from, max)}%;--to:${width}%;width:${width}%;animation:barfill .6s ease both`;
  return `<div class="bar ${kind}${kind === 'hp' && max && value <= max * 0.3 ? ' low' : ''}"><span>${label}</span><div><i style="${fill}"></i><b>${max ? `${fmt(value)} / ${fmt(max)}` : t('ui.bar.max_level')}</b></div></div>`;
}
const vitals = (c: Character) => `<section class="vitals">${bar('hp', c.hp, c.maxHp)}${bar('mp', c.mana, c.maxMana)}${bar('xp', c.xp, c.level >= 100 ? 0 : xpToNext(c.level))}</section>`;

function topbar(c: Character | null, ui: UiState) {
  const unread = c?.notices.filter((n) => !n.read) ?? [];
  return `<header class="topbar"><button class="brand" data-page="personagem"><span class="brand-mark">${ART_READY.includes('IMG_UI_BRAND_EMBLEM') ? '<img src="/art/IMG_UI_BRAND_EMBLEM.webp" alt="">' : icon('spark')}</span><span><b>Brave Isekai</b><small><span class="topbar-ver">${VERSION} · </span>rev. ${GDD_REVISION}</small></span></button><div class="top-actions">
  ${c ? `<button class="wallet" data-modal="wallet" aria-label="${t('ui.aria.wallet')}">${icon('coin')}<b>${shortGold(c.gold)}</b></button><button class="icon-btn ${unread.some((n) => n.priority === 3) ? 'alert' : ''}" data-modal="notices" aria-label="${t('ui.aria.notices')}">${icon('bell')}${unread.length ? `<sup>${unread.length > 99 ? '99+' : unread.length}</sup>` : ''}</button>` : ''}
  <button class="icon-btn" data-modal="settings" aria-label="${t('ui.aria.settings')}">${icon('gear')}</button></div></header>`;
}
const banner = (artId: string, kicker: string, title: string, text: string, glyph: string, cls = '') => `<section class="banner ${cls}">${backdrop(artId)}${icon(glyph, 'banner-glyph')}<span class="kicker">${kicker}</span><h1>${title}</h1><p>${text}</p></section>`;
/** Imagem de fundo de banner; sem a arte, só a etiqueta com o ID. */
function backdrop(id: string) {
  return ART_READY.includes(id) ? `<img class="backdrop-art" src="/art/${id}.webp" alt="">` : `<small class="art-tag">${id}</small>`;
}
const panel = (title: string, body: string, tag = '', cls = '') => `<section class="panel ${cls}"><div class="panel-head"><h2>${title}</h2>${tag ? `<span class="tag">${tag}</span>` : ''}</div>${body}</section>`;
/** Seletor de idioma como controle segmentado — mesmo padrão visual das abas de filtro (`.tabs`): os 3 idiomas lado a lado, com o atual marcado. Um só componente, usado na criação de personagem e em Ajustes; o clique é tratado em `src/main.ts` (`data-language`). */
const languagePicker = () => `<div class="lang-picker"><label>${t('ui.settings.language')}</label><div class="tabs" role="group" aria-label="${t('ui.settings.language')}">${LANGUAGES.map((l) => `<button type="button" data-language="${l}" class="${l === getLanguage() ? 'active' : ''}" aria-pressed="${l === getLanguage()}">${LANGUAGE_LABELS[l]}</button>`).join('')}</div></div>`;
/** Seletor de tema — mesmo padrão do seletor de idioma (controle segmentado
 *  com o atual marcado): um botão por tema (`data-theme`), com um ponto de
 *  cor (`swatch`) antes do nome e a descrição do tema ativo abaixo.
 *  No modo compacto (criação de personagem) o rótulo vira só "Tema" e a
 *  descrição some, para não poluir a tela; em Ajustes (modo completo) o
 *  título longo e a descrição ficam como antes. O clique é tratado em
 *  `src/main.ts` (`data-theme`). */
const themePicker = (ui: UiState, compact = false) => `<div class="theme-picker"><label>${compact ? t('ui.theme.label') : t('ui.theme.title')}</label><div class="tabs" role="group" aria-label="${t('ui.theme.title')}">${THEMES.map((th) => `<button type="button" data-theme="${th.id}" class="${th.id === ui.theme ? 'active' : ''}" aria-pressed="${th.id === ui.theme}"><span class="dot" style="background:${th.swatch}"></span>${t(th.nameKey)}</button>`).join('')}</div>${compact ? '' : `<p class="hint">${t(THEMES.find((th) => th.id === ui.theme)!.descKey)}</p>`}</div>`;

function heroBook(l: Lineage) {
  if (!l.heroes.length) return '';
  return panel(t('ui.hero.book'), `<div class="list">${l.heroes.map((h) => `<div class="line"><span class="medal">${icon('crown')}</span><div><b>${esc(h.name)}${h.heirSex && h.heirAncestor ? ` · ${esc(heirDisplayTitle(h.heirSex, h.heirAncestor))}` : ''}</b><small>${esc(classLabel(h.gameClass))} · ${t('ui.hero.level', { level: h.level })} · ${h.rank === 'Sem registro' ? t('ui.hero.no_guild') : t('ui.hero.rank', { rank: h.rank })} · ${t('ui.hero.lived_years', { age: h.age })} · ${date(h.diedAt)}</small></div></div>`).join('')}</div>`, `${l.heroes.length}`);
}
function createView(l: Lineage, ui: UiState) {
  const ancestor = pendingAncestor(l);
  const intro = ancestor
    ? `${banner('IMG_BANNER_MEMORIAL', t('ui.create.memorial_kicker'), t('ui.create.memorial_title', { name: ancestor.name }), t('ui.create.memorial_text', { age: ancestor.age }), 'moon', 'big memorial')}`
    : banner('IMG_BANNER_SUMMON', t('ui.create.kicker'), t('ui.create.title'), t('ui.create.text'), 'spark', 'big');
  return `${intro}
  <div class="prefs-bar">${languagePicker()}${themePicker(ui, true)}</div>
  <form id="create-form">
  ${ancestor ? panel(t('ui.create.lineage'), `<label class="check"><input type="checkbox" name="heir" checked> ${t('ui.create.heir', { name: esc(ancestor.name) })}</label><ul class="benefits">${heirBenefits(ancestor).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="hint">${t('ui.create.no_heir_hint')}</p>`) : ''}
  ${panel(t('ui.create.step1'), `<div class="form-grid"><label>${t('ui.create.name')}<input name="name" maxlength="24" required placeholder="${t('ui.create.name_ph')}"></label><label>${t('ui.create.sex')}<select name="sex"><option value="Masculino">${t('ui.create.sex.male')}</option><option value="Feminino">${t('ui.create.sex.female')}</option><option value="Outros">${t('ui.create.sex.other')}</option></select></label></div><div class="pick-grid three">${AVATARS.map((a, i) => `<label class="pick"><input type="radio" name="avatar" value="${a.id}" ${i ? '' : 'checked'}><button type="button" class="avatar-btn" data-modal="avatar:${a.id}" aria-label="${t(AVATAR_LABEL[a.id])} — ${t(AVATAR_CARD[a.id].title)}">${art(a.image, 'hero', 'portrait')}</button><b>${t(AVATAR_LABEL[a.id])}</b><button type="button" class="btn small ghost avatar-meet-btn" data-modal="avatar:${a.id}" aria-label="${t('ui.create.avatar.meet')} ${t(AVATAR_LABEL[a.id])}">${t('ui.create.avatar.meet')}</button></label>`).join('')}</div>`)}
  ${panel(t('ui.create.step2'), `<div class="pick-grid four">${(['magical', 'physical', 'blessed', 'renegade'] as GameClass[]).map((c, i) => `<label class="pick class-${c}"><input type="radio" name="gameClass" value="${c}" ${i ? '' : 'checked'}>${art(`IMG_CLASS_${c.toUpperCase()}`, CLASS_INFO[c].glyph, 'square')}<b>${classLabel(c)}</b><small>${t(CLASS_INFO[c].key)}</small></label>`).join('')}</div>`)}
  ${panel(t('ui.create.step3'), `${art('IMG_GODDESS_BANNER', 'spark', 'region goddess-banner')}<p class="goddess-talk"><button type="button" class="btn primary" data-modal="goddess">${t('ui.create.goddess.talk')}</button></p><div class="pick-grid three">${(['wealth', 'divine_power', 'worker'] as GoddessBonus[]).map((id, i) => `<label class="pick boon"><input type="radio" name="goddessBonus" value="${id}" ${i ? '' : 'checked'}>${art(`IMG_BOON_${id.toUpperCase()}`, GODDESS_GLYPH[id], 'thumb')}<b>${goddessName(id)}</b><small>${goddessDescription(id)}</small></label>`).join('')}</div>`)}
  <button class="btn primary huge" type="submit">${icon('spark')} ${ancestor ? t('ui.create.continue') : t('ui.create.start')}</button></form>${heroBook(l)}`;
}

function lifePanel(c: Character) {
  const limit = maxAge(c.level);
  const left = limit - c.age;
  const nextBirthday = Math.max(0, c.createdAt + (c.age - 17) * YEAR_MS - Date.now());
  const days = Math.ceil(nextBirthday / 86_400_000);
  const old = c.age >= warningAges(c.level)[0];
  return panel(t('ui.life.title'), `<div class="meter-line life"><i style="width:${pct(c.age - 18, limit - 18)}%"></i></div><div class="stats"><span><small>${t('ui.life.age')}</small>${c.age}</span><span><small>${t('ui.life.limit')}</small>${limit}</span><span><small>${t('ui.life.birthday_in')}</small>${t('ui.life.days', { days })}</span><span><small>${t('ui.life.ends')}</small>${new Date(deathAt(c)).toLocaleDateString(locale())}</span></div><p class="${old ? 'warning' : 'hint'}">${t('ui.life.hint', { extra: c.level < 100 ? t('ui.life.hint_level') : t('ui.life.hint_max') })}</p>`, t('ui.life.years_left', { left }));
}
function statsPanel(c: Character) {
  const s = { ...emptyStats(), ...c.stats };
  const rows: [string, string][] = [[t('ui.stats.fights'), fmt(s.fights)], [t('ui.stats.wins'), fmt(s.wins)], [t('ui.stats.losses'), fmt(s.losses)], [t('ui.stats.draws'), fmt(s.draws)], [t('ui.stats.fled'), fmt(s.fled)], [t('ui.stats.winrate'), s.fights ? `${Math.round((100 * s.wins) / s.fights)}%` : '—'], [t('ui.stats.bosses'), fmt(s.bosses)], [t('ui.stats.contracts'), fmt(s.contracts)], [t('ui.stats.work_cycles'), fmt(s.workCycles)], [t('ui.stats.items_gathered'), fmt(s.itemsGathered)], [t('ui.stats.crafted'), fmt(s.crafted)], [t('ui.stats.gold_earned'), fmt(s.goldEarned)]];
  return panel(t('ui.stats.title'), `<div class="stats">${rows.map(([l, x]) => `<span><small>${l}</small>${x}</span>`).join('')}</div><p class="hint">${t('ui.stats.since')}</p>`);
}
/** Companheira (0.6.24, ajustes 0.6.25): a escolha/troca saiu da ficha
 * do herói e vive numa aba própria do Deck; no Herói só aparece a ativa,
 * em resumo — e nada, se nenhuma foi escolhida. Só as desbloqueadas são
 * selecionáveis; as bloqueadas mostram o requisito e o progresso até ele.
 * A ativa pode ser removida (`clearWaifu`, botão Remover no resumo e no
 * card da ativa). O card mostra papel · classe · cidade — nunca elemento
 * (regra: só monstros e chefes têm elemento). O retrato usa
 * o .webp quando entregue (`ART_READY`); antes disso, `art()` mostra o
 * glifo + ID — nunca uma imagem quebrada. */
const waifuHearts = (affinity: number) => '♥'.repeat(affinity) + '♡'.repeat(Math.max(0, 5 - affinity));
/** Texto de afinidade do card e do banner de lore (0.6.32, afinidade por
 * pontos): "ativa/afinidade" + progresso em pontos até a próxima estrela
 * ("0 / 500 pontos para 2 estrelas") ou "Afinidade máxima" na 5ª estrela. */
function waifuAffinityText(c: Character, id: string, isActive: boolean): string {
  const affinity = affinityOf(c, id);
  const base = isActive
    ? t('ui.hero.waifu_active', { name: waifuName(id), level: affinity })
    : t('ui.hero.waifu_affinity', { level: affinity });
  const p = affinityProgress(c, id);
  return p
    ? `${base} · ${t('ui.hero.waifu_affinity_progress', { points: fmt(p.points), next: fmt(p.nextAt), level: p.nextStar })}`
    : `${base} · ${t('ui.hero.waifu_affinity_max')}`;
}
/** Progresso (0–100) até o desbloqueio, só para exibição: nível para
 * Kassia (36) e Elara/Brenna (71, limitado pelo Rank A); rank
 * para Mina e Elowen (registro) e Fenra (Rank D). */
function waifuProgress(c: Character, id: string): number {
  if (isWaifuUnlocked(c, id)) return 100;
  const rankPct = (target: string) => {
    if (c.guildRank === 'Sem registro') return 0;
    return Math.min(100, Math.round((100 * (RANKS.indexOf(c.guildRank as (typeof RANKS)[number]) + 1)) / (RANKS.indexOf(target as (typeof RANKS)[number]) + 1)));
  };
  switch (id) {
    case 'mina':
    case 'elowen': return 0;
    case 'fenra': return rankPct('D');
    case 'kassia': return Math.min(100, Math.round((100 * c.level) / 36));
    default: return Math.min(Math.round((100 * c.level) / 71), rankPct('A'));
  }
}
/** Card da companheira (0.6.32): o retrato é um botão — clicar nele dispara
 * o efeito de clique (brilho da classe + fala aleatória, `ui.waifuSay`) —
 * e o botão "Conhecer" abre o banner de lore (`modal waifu:<id>`), como a
 * carta da Deusa. Skins (0.6.36): o retrato é o da skin equipada e o rodapé
 * mostra qual skin ela está vestindo; o botão "Detalhe" abre a tela da
 * Waifu, com a fileira de skins. */
function waifuCard(c: Character, w: (typeof WAIFUS)[number], mode: 'select' | 'summary', ui?: UiState) {
  const unlocked = isWaifuUnlocked(c, w.id);
  const affinity = affinityOf(c, w.id);
  const isActive = c.waifu === w.id;
  const progress = waifuProgress(c, w.id);
  const cheer = ui?.waifuSay?.id === w.id;
  const skin = waifuSkinOf(c, w.id);
  const removeBtn = isActive ? `<button class="btn small" data-waifu-remove="1">${t('ui.hero.waifu_remove')}</button>` : '';
  const meetBtn = `<button class="btn small ghost" data-modal="waifu:${w.id}">${t('ui.hero.waifu_meet')}</button>`;
  const detailBtn = mode === 'select' ? `<button class="btn small ghost" data-waifu-detail="${w.id}">${t('ui.skins.detail')}</button>` : '';
  const button = mode === 'summary'
    ? `<div class="row"><button class="btn small" data-page="deck" data-deck-tab="companion">${t('ui.hero.waifu_change')}</button>${removeBtn}${meetBtn}</div>`
    : isActive
      ? `<div class="row"><button class="btn small" disabled>${t('ui.hero.waifu_chosen')}</button>${removeBtn}${meetBtn}${detailBtn}</div>`
      : `<div class="row"><button class="btn small ${unlocked ? 'primary' : ''}" data-waifu="${w.id}" ${off(!unlocked)}>${t('ui.hero.waifu_choose')}</button>${meetBtn}${detailBtn}</div>`;
  return `<article class="waifu-card ${isActive ? 'active' : ''} ${unlocked ? '' : 'locked'} ${cheer ? `cheer cheer-${w.gameClass}` : ''}"><div class="waifu-art"><button type="button" class="waifu-art-btn" data-waifu-say="${w.id}" aria-label="${esc(waifuName(w.id))}">${art(waifuSkinArtId(c, w.id), 'heart', 'portrait')}</button>${unlocked ? '' : `<span class="waifu-lock">${icon('lock')}</span>`}</div><div class="waifu-body"><div class="waifu-head"><b>${esc(waifuName(w.id))}</b>${isActive ? `<span class="tag">${t('ui.hero.waifu_chosen')}</span>` : ''}</div><small>${esc(waifuRole(w.id))} · ${esc(classLabel(w.gameClass))} · ${esc(w.city)}</small><p><b>${t('ui.hero.waifu_passive')}:</b> ${esc(waifuPassive(w.id))}</p><p><b>${t('ui.hero.waifu_intervention')}:</b> ${esc(waifuIntervention(w.id))}</p>${cheer ? `<p class="waifu-say"><span class="waifu-sparkles" aria-hidden="true">✦ ✦ ✦</span>${esc(ui!.waifuSay!.line)}</p>` : ''}${unlocked ? `<small><span class="hearts">${waifuHearts(affinity)}</span> ${waifuAffinityText(c, w.id, isActive)} · ${t('ui.skins.current', { name: skinName(w.id, skin) })}</small>` : `<small>${icon('lock')} ${t('ui.hero.waifu_locked')} — ${esc(waifuUnlock(w.id))}</small><div class="meter-line"><i style="width:${progress}%"></i></div>`}${button}</div></article>`;
}
/** Seleção completa das 6 Waifus (aba Companheira do Deck). Skins (0.6.36):
 * com o detalhe aberto (`ui.waifuDetail`), a aba vira a tela da Waifu. */
function waifuSelectPanel(c: Character, ui: UiState) {
  if (ui.waifuDetail) {
    const w = WAIFUS.find((x) => x.id === ui.waifuDetail);
    if (w) return waifuDetailView(c, ui, w);
    ui.waifuDetail = undefined;
  }
  return panel(t('ui.hero.waifu_title'), `<p class="hint">${t('ui.deck.companion_hint')}</p><p class="hint">${t('ui.skins.list_hint')}</p><div class="waifu-grid">${WAIFUS.map((w) => waifuCard(c, w, 'select', ui)).join('')}</div>`);
}
/** Detalhe da Waifu (Skins, 0.6.36): retrato grande da skin em
 * pré-visualização (ou da equipada), mini lore da skin, passiva,
 * intervenção, afinidade e a fileira de skins — tocar pré-visualiza;
 * "Equipar" veste a desbloqueada; a bloqueada mostra a missão, com o
 * botão para a Guilda. A skin só muda a imagem; nada de mecânica. */
function waifuDetailView(c: Character, ui: UiState, w: (typeof WAIFUS)[number]) {
  const unlocked = isWaifuUnlocked(c, w.id);
  const affinity = affinityOf(c, w.id);
  const isActive = c.waifu === w.id;
  const equipped = waifuSkinOf(c, w.id);
  const skins = skinsOf(w.id);
  const preview = ui.waifuSkinPreview && skins.some((s) => s.id === ui.waifuSkinPreview) ? ui.waifuSkinPreview : equipped;
  const previewUnlocked = isSkinUnlocked(c, w.id, preview);
  const cheer = ui?.waifuSay?.id === w.id;
  const skinBtn = (s: (typeof skins)[number]) => {
    const un = isSkinUnlocked(c, w.id, s.id);
    const m = missionForSkin(w.id, s.id);
    const tag = s.id === 'padrao' ? esc(skinTag(w.id, s.id)) : m ? t(`ui.skins.difficulty_${m.difficulty}`) : '';
    return `<button type="button" class="skin-pick ${preview === s.id ? 'active' : ''} ${un ? '' : 'locked'}" data-skin-preview="${s.id}" aria-pressed="${preview === s.id}">${art(skinArtId(w.id, s.id), 'heart', 'thumb')}<b>${esc(skinName(w.id, s.id))}</b><small>${tag}</small>${un ? '' : `<span class="skin-lock">${icon('lock')}</span>`}</button>`;
  };
  const skinAction = !unlocked ? `<button class="btn small" disabled>${icon('lock')} ${t('ui.hero.waifu_locked')} — ${esc(waifuUnlock(w.id))}</button>`
    : previewUnlocked
      ? preview === equipped
        ? `<button class="btn small" disabled>${t('ui.skins.equipped')}</button>`
        : `<button class="btn small primary" data-skin-equip="${preview}">${t('ui.skins.equip')}</button>`
      : `<button class="btn small" disabled>${t('ui.skins.locked')}</button><button class="btn small primary" data-page="guilda" data-guild-tab="people">${t('ui.skins.see_mission')}</button>`;
  const chooseRow = isActive
    ? `<button class="btn small" disabled>${t('ui.hero.waifu_chosen')}</button><button class="btn small" data-waifu-remove="1">${t('ui.hero.waifu_remove')}</button>`
    : `<button class="btn small ${unlocked ? 'primary' : ''}" data-waifu="${w.id}" ${off(!unlocked)}>${t('ui.hero.waifu_choose')}</button>`;
  return `<div class="prep-head"><button class="btn small ghost" data-waifu-detail-back="1">${t('ui.skins.back')}</button></div>
  ${panel(t('ui.hero.waifu_title'), `<div class="waifu-detail ${cheer ? `cheer cheer-${w.gameClass}` : ''}"><div class="waifu-art"><button type="button" class="waifu-art-btn" data-waifu-say="${w.id}" aria-label="${esc(waifuName(w.id))}">${art(skinArtId(w.id, preview), 'heart', 'portrait')}</button>${unlocked ? '' : `<span class="waifu-lock">${icon('lock')}</span>`}</div><div class="waifu-body"><div class="waifu-head"><b>${esc(waifuName(w.id))}</b>${isActive ? `<span class="tag">${t('ui.hero.waifu_chosen')}</span>` : ''}</div><small>${esc(waifuTitle(w.id))} · ${esc(waifuRole(w.id))} · ${esc(classLabel(w.gameClass))} · ${esc(w.city)}</small><p>${esc(skinLore(w.id, preview))}</p><p><b>${t('ui.hero.waifu_passive')}:</b> ${esc(waifuPassive(w.id))}</p><p><b>${t('ui.hero.waifu_intervention')}:</b> ${esc(waifuIntervention(w.id))}</p>${cheer ? `<p class="waifu-say"><span class="waifu-sparkles" aria-hidden="true">✦ ✦ ✦</span>${esc(ui!.waifuSay!.line)}</p>` : ''}<small><span class="hearts">${waifuHearts(affinity)}</span> ${waifuAffinityText(c, w.id, isActive)}</small><small>${t('ui.skins.current', { name: skinName(w.id, equipped) })}${preview === equipped ? ` · ${t('ui.skins.equipped')}` : ''}</small><div class="row">${chooseRow}<button class="btn small ghost" data-modal="waifu:${w.id}">${t('ui.hero.waifu_meet')}</button></div></div></div>`)}
  ${panel(t('ui.skins.title'), skins.length > 1 ? `<p class="hint">${t('ui.skins.hint')}</p><div class="skin-row">${skins.map(skinBtn).join('')}</div><div class="row">${skinAction}</div><p class="hint">${t('ui.skins.note')}</p>` : `<p class="hint">${t('ui.skins.none')}</p><p><small>${t('ui.skins.default_equipped')}</small></p>`)}`;
}
/** Resumo da ativa na ficha do Herói — e nada, se nenhuma foi escolhida. */
function waifuActiveSummary(c: Character, ui: UiState) {
  const w = WAIFUS.find((x) => x.id === c.waifu);
  if (!w) return '';
  return panel(t('ui.hero.waifu_title'), `<div class="waifu-grid single">${waifuCard(c, w, 'summary', ui)}</div>`);
}
function characterView(c: Character, ui: UiState) {
  const attrs = [[t('ui.attr.power'), 'power', c.power, 'swords', t('ui.attr.power_desc')], [t('ui.attr.resistance'), 'resistance', c.resistance, 'shield', t('ui.attr.resistance_desc')], [t('ui.attr.luck'), 'luck', c.luck, 'star', t('ui.attr.luck_desc')]] as const;
  return `<section class="hero class-${c.gameClass}">${art(avatarOf(c.avatar).image, 'hero', 'portrait')}<div class="hero-info"><span class="kicker">${classLabel(c.gameClass)} · ${c.city}</span><h1>${esc(c.name)}</h1><p>${t(SEX_LABEL[c.sex])} · ${t('ui.hero.age_years', { age: c.age })}${[rankTitle(c.guildRank), c.heirSex && c.heirAncestor ? heirDisplayTitle(c.heirSex, c.heirAncestor) : ''].filter(Boolean).map((x) => ` · ${esc(x)}`).join('')}</p><div class="chips"><span class="chip level">${t('ui.hero.level', { level: c.level })}</span><span class="chip">${c.guildRank === 'Sem registro' ? t('ui.hero.no_guild') : t('ui.hero.rank', { rank: c.guildRank })}</span><span class="chip">${icon(GODDESS_GLYPH[c.goddessBonus])}${goddessName(c.goddessBonus)}</span></div></div></section>${vitals(c)}
  ${c.deck.length ? '' : `<section class="panel callout"><div><b>${t('ui.hero.first_step')}</b><p>${t('ui.hero.first_step_text')}</p></div><button class="btn primary" data-page="deck">${t('ui.hero.open_deck')}</button></section>`}
  ${lifePanel(c)}
  ${panel(t('ui.attr.title'), `<div class="attrs">${attrs.map(([n, k, v, g, d]) => `<div class="attr ${k}"><span class="medal">${icon(g)}</span><div><b>${n}</b><small>${d}</small><div class="pips"><i style="width:${pct(v, 100)}%"></i></div></div><strong>${v}</strong><button class="btn round" data-attribute="${k}" aria-label="${t('ui.attr.add_point', { name: n })}" ${off(c.freeAttributePoints <= 0 || v >= attributeCap(c.level))}>${icon('plus')}</button></div>`).join('')}</div><p class="hint">${t('ui.attr.cap', { cap: attributeCap(c.level) })}</p>`, t('ui.attr.free_points', { count: c.freeAttributePoints }))}
  ${panel(t('ui.hero.blessing'), `<p class="hint">${goddessDescription(c.goddessBonus)}</p><div class="stats"><span><small>${t('ui.currency.gold')}</small>${fmt(c.gold)}</span><span><small>PMG</small>${fmt(c.guildMerit)}</span><span><small>${t('ui.currency.seals')}</small>${c.seals}</span><span><small>${t('ui.hero.deck_cards')}</small>${c.deck.length}/20</span></div>`)}
  ${waifuActiveSummary(c, ui)}
  ${statsPanel(c)}
  ${panel(t('ui.hero.effects'), c.activeEffects.map((e) => `<p class="effect">${icon('spark')}<b>${esc(effectName(e.effectId))}</b> +${e.value} ${statLabel(e.stat)} <small>${t('ui.hero.effect_until', { date: date(e.endsAt) })}</small></p>`).join('') || `<p class="hint">${t('ui.hero.no_effects')}</p>`)}`;
}

/** Presets de deck (Opção 2, Fase 2): os 3 espaços, salvar o deck atual e
 * carregar um salvo. Um só componente, usado na aba Preparação do Deck e
 * na tela de preparação da Caçar em telas (0.6.33) — a fonte da verdade é
 * a mesma (`c.deckPresets`), sem duplicar estado. */
function deckPresetPanel(c: Character) {
  return panel(t('ui.deck.preset_title'), `<div class="list">${[0, 1, 2].map((i) => { const p = c.deckPresets?.[i]; return `<div class="line"><div><b>${t('ui.deck.preset_slot', { slot: i + 1 })}</b><small>${p?.length ? t('ui.deck.preset_cards', { count: p.length }) : t('ui.deck.preset_empty')}</small></div><div class="row"><button class="btn small" data-save-preset="${i}">${t('ui.deck.preset_save')}</button><button class="btn small primary" data-load-preset="${i}" ${off(!p?.length)}>${t('ui.deck.preset_load')}</button></div></div>`; }).join('')}</div><p class="hint">${t('ui.deck.preset_hint')}</p>`);
}
function deckView(c: Character, ui: UiState) {
  const all = getCardsForClass(c.gameClass).slice().sort((a, b) => a.level - b.level || a.number - b.number);
  const filters: [string, string][] = [['livres', t('ui.deck.filter.free')], ['attack', t('ui.cardkind.attack')], ['defense', t('ui.cardkind.defense')], ['heal', t('ui.cardkind.heal')], ['support', t('ui.cardkind.support')], ['todas', t('ui.deck.filter.all')]];
  const shown = all.filter((x) => (ui.deckFilter === 'todas' ? true : ui.deckFilter === 'livres' ? x.level <= c.level : cardKind(x) === ui.deckFilter));
  const unique = [...new Set(c.deck)];
  const cost = c.deck.length ? Math.round(c.deck.reduce((a, id) => a + CARD_BY_ID.get(id)!.mana, 0) / c.deck.length) : 0;
  /** Abas do Deck (0.6.24): Cartas, Preparação (presets) e Companheira. */
  const tab = ui.deckTab === 'companion' ? 'companion' : ui.deckTab === 'preparation' ? 'preparation' : 'cards';
  const deckTabs: [string, string][] = [['cards', t('ui.deck.tab_cards')], ['preparation', t('ui.deck.tab_preparation')], ['companion', t('ui.deck.tab_companion')]];
  const tabs = `<div class="tabs" role="tablist" aria-label="${t('ui.deck.title')}">${deckTabs.map(([id, l]) => `<button data-deck-tab="${id}" class="${tab === id ? 'active' : ''}" aria-pressed="${tab === id}">${l}</button>`).join('')}</div>`;
  const cardsSection = `${panel(t('ui.deck.equipped'), `<div class="meter-line"><i style="width:${c.deck.length * 5}%"></i></div><p class="hint">${t('ui.deck.avg_cost', { cost })}</p><div class="equipped">${unique.map((id) => { const x = CARD_BY_ID.get(id)!; const kind = cardKind(x); return `<button class="slot ${kind}" data-remove="${c.deck.lastIndexOf(id)}">${icon(KINDS[kind].glyph)}<span>${esc(cardName(x.id))}<small>${x.mana} ${manaUnit()}</small></span><b>×${c.deck.filter((d) => d === id).length}</b></button>`; }).join('') || `<p class="hint">${t('ui.deck.empty')}</p>`}</div>`, `${c.deck.length}/20`)}
  <div class="tabs">${filters.map(([id, l]) => `<button data-deck-filter="${id}" class="${ui.deckFilter === id ? 'active' : ''}">${l}</button>`).join('')}</div>
  <div class="card-list">${shown.map((x) => { const n = c.deck.filter((id) => id === x.id).length, locked = x.level > c.level; return gameCard(x, `<button class="btn small ${locked ? '' : 'primary'}" data-add="${x.id}" ${off(locked || n >= 5 || c.deck.length >= 20)}>${locked ? `${icon('lock')} ${t('ui.deck.level_lock', { level: x.level })}` : t('ui.deck.equip', { count: n })}</button>`, locked ? 'locked' : n ? 'owned' : '', false, { values: deckCardValues(c, x), variant: 'list' }); }).join('') || `<p class="hint">${t('ui.deck.no_cards')}</p>`}</div>`;
  const prepSection = deckPresetPanel(c);
  return `${banner('IMG_BANNER_DECK', t('ui.deck.banner_kicker'), t('ui.deck.title'), t('ui.deck.banner_text'), 'cards')}
  ${tabs}
  ${tab === 'companion' ? waifuSelectPanel(c, ui) : tab === 'preparation' ? prepSection : cardsSection}`;
}

const ITEM_GLYPH: Record<string, string> = { coletaveis: 'leaf', drops: 'skull', fabricados: 'drop' };
function inventoryView(c: Character) {
  return `${banner('IMG_BANNER_INVENTORY', t('ui.inv.kicker'), t('ui.inv.title'), t('ui.inv.count', { count: fmt(c.inventory.reduce((a, x) => a + x.quantity, 0)) }), 'bag')}
  <div class="item-grid">${c.inventory.map((x) => `<article class="item ${x.category}">${art(itemId(x.id), ITEM_GLYPH[x.category] ?? 'bag', 'thumb')}<div><b>${esc(itemName(x.id))}</b><small>${esc(itemCategoryLabel(x.category))} · ${x.value} ${t('ui.currency.gold')}</small></div><strong>×${fmt(x.quantity)}</strong><div class="row">${x.category === 'fabricados' && isUsable(x.id) ? `<button class="btn small primary" data-use="${esc(x.id)}">${t('ui.inv.use')}</button>` : ''}<button class="btn small" data-sell="${esc(x.id)}" data-qty="1">${t('ui.inv.sell_one')}</button><button class="btn small" data-sell="${esc(x.id)}" data-qty="${x.quantity}">${t('ui.inv.sell_all')}</button><button class="btn small ghost" data-discard="${esc(x.id)}">${t('ui.inv.discard')}</button></div></article>`).join('') || panel(t('ui.inv.empty_title'), `<p class="hint">${t('ui.inv.empty_text')}</p>`)}</div>`;
}

function workshop(c: Character) {
  const groups = [['food', t('ui.workshop.food'), 'drop'], ['talisman', t('ui.workshop.talisman'), 'spark'], ['package', t('ui.workshop.package'), 'bag']] as const;
  return panel(t('ui.workshop.title'), art('IMG_PLACE_WORKSHOP', 'spark', 'wide cover') + groups.map(([kind, title, glyph]) => `<h3>${title}</h3><div class="list">${RECIPES.filter((r) => r.kind === kind).map((r) => { const ok = r.needs.every(([n, q]) => countItem(c, n) >= q) && c.gold >= r.fee; return `<div class="line">${art(itemId(r.id), glyph, 'thumb')}<div><b>${itemName(r.id)}</b><small>${r.text} ${r.needs.map(([n, q]) => `${itemName(n)} ${countItem(c, n)}/${q}`).join(' · ')} · ${r.fee} ${t('ui.currency.gold')}</small></div><button class="btn small primary" data-craft="${r.id}" ${off(!ok)}>${t('ui.workshop.craft')}</button></div>`; }).join('')}</div>`).join('') + cloneSection(c));
}
/** Clone (Luta Contínua, Lote 2b): seção nova na Oficina — criar (ouro +
 * materiais da cidade, sem reembolso), preparo de 2 min com contagem
 * regressiva, ou o tempo restante do clone ativo. Sem botão "dispensar"
 * nesta versão (decisão C5). */
function cloneSection(c: Character) {
  if (c.clonePreparing || c.clone) return `<h3>${t(c.clonePreparing ? 'ui.clone.preparing_title' : 'ui.clone.title')}</h3><div id="clone-timer">${cloneTimer(c)}</div>`;
  const cost = CLONE_COSTS[c.city];
  const afford = c.gold >= cost.fee && cost.needs.every(([n, q]) => countItem(c, n) >= q);
  const blocked = cloneBlock(c);
  return `<h3>${t('ui.clone.title')}</h3><div class="line"><div><b>${t('ui.clone.title')}</b><small>${t('ui.clone.text')} ${cost.needs.map(([n, q]) => `${itemName(n)} ${countItem(c, n)}/${q}`).join(' · ')} · ${cost.fee} ${t('ui.currency.gold')}</small><small>${t('ui.clone.no_refund')}</small></div><button class="btn small primary" data-action="create-clone" ${off(!afford || blocked)}>${t('ui.clone.create')}</button></div>${blocked ? `<p class="hint">${esc(blocked)}</p>` : ''}`;
}
/** Contagem regressiva do preparo do Clone (2 min) ou o tempo restante do
 * clone ativo (6 h) — mesmo relógio `h:mm:ss` do trabalho; atualizado a
 * cada segundo pelo `tick()` em `main.ts` (`#clone-timer`). */
export function cloneTimer(c: Character) {
  const clock = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  // O preparo dura só 2 min: a contagem é em `mm:ss` ("02:00" → "00:00").
  const short = (ms: number) => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  if (c.clonePreparing) {
    const left = clonePreparingLeft(c);
    return `<div class="clock">${short(left)}</div><div class="meter-line"><i style="width:${pct(CLONE_PREP_MS - left, CLONE_PREP_MS)}%"></i></div><p class="hint">${t('ui.clone.ready_in', { time: short(left) })}</p><p class="hint">${t('ui.clone.allows')}</p><p class="hint">${t('ui.clone.no_refund')}</p>`;
  }
  if (c.clone) {
    const left = cloneLeft(c);
    return `<div class="clock">${clock(left)}</div><div class="meter-line"><i style="width:${pct(left, CLONE_DURATION_MS)}%"></i></div><p class="hint">${t('ui.clone.active', { time: clock(left) })}</p>`;
  }
  return '';
}
function cityView(c: Character) {
  const service = (artId: string, glyph: string, title: string, text: string, attr: string) => `<button class="service" ${attr}>${art(artId, glyph, 'wide place')}<b>${title}</b><small>${text}</small></button>`;
  return `<section class="scene city-${c.city.toLowerCase()}">${art(`IMG_CITY_${c.city.toUpperCase()}`, 'city', 'wide')}<div><span class="kicker">${t('ui.city.you_are_in')}</span><h1>${c.city}</h1><p>${cityDesc(c.city.toLowerCase())}</p></div></section>${vitals(c)}
  <div class="services">${service(`IMG_PLACE_TAVERN_${c.city.toUpperCase()}`, 'drop', cityTavern(c.city.toLowerCase()), t('ui.city.meal', { cost: serviceCost(c, 20) }), 'data-action="meal"')}${service(`IMG_PLACE_INN_${c.city.toUpperCase()}`, 'moon', cityInn(c.city.toLowerCase()), t('ui.city.sleep', { cost: serviceCost(c, 50, true) }), 'data-action="sleep"')}${service('IMG_PLACE_MARKET', 'coin', t('ui.city.market'), t('ui.city.market_text'), 'data-page="inventario"')}</div>
  ${workshop(c)}
  ${panel(t('ui.city.travel'), `<div class="travel">${CITIES.filter((x) => x.name !== c.city).map((x) => { const why = travelBlock(c, x.name); return `<article class="dest city-${x.name.toLowerCase()}">${art(`IMG_CITY_${x.name.toUpperCase()}`, 'city', 'wide')}<h3>${x.name}</h3><small>${t('ui.city.levels', { min: x.min, max: x.max })}</small><button class="btn small primary" data-travel="${x.name}" ${off(why)}>${why ? `${icon('lock')} ${why}` : t('ui.city.travel_cost', { cost: TRAVEL_COST })}</button></article>`; }).join('')}</div>`)}`;
}

/** Trava de uma região na Caçar em telas (0.6.33): `''` = dá para caçar
 * aqui; senão o motivo — outra cidade (precisa viajar) ou nível abaixo do
 * mínimo da região (a regra antiga: `nível < min − 1`, o selo mostra
 * `min − 1`). O Rank A de Zarik não entra aqui: a viagem em si trava na
 * tela da cidade (`travelBlock`). */
export function regionLock(c: Character, r: (typeof REGIONS)[number]): string {
  if (r.city !== c.city) return t('ui.hunt.travel_lock', { city: r.city });
  if (c.level < r.min - 1) return t('ui.hunt.level_lock', { level: r.min - 1 });
  return '';
}
/** Reconhecimento (Opção 2, Fase 2): fraqueza elemental + tendência do deck,
 * derivadas dos dados reais do monstro — sem fraqueza quando o elemento é Neutro. */
function scoutLine(m: (typeof REGIONS)[number]['monsters'][number], r: (typeof REGIONS)[number]) {
  if (!m.species || !m.element) return '';
  const weak = elementWeakness(m.element);
  const tendency = scoutMonsterDeck(m, r);
  return `<small>${weak ? t('ui.hunt.scout_weakness', { element: elementName(weak) }) : t('ui.hunt.scout_no_weakness')} · ${t('ui.hunt.scout_deck', { tendency: t('ui.hunt.scout_deck_' + tendency.dominant) })}</small>`;
}
/** Rótulo da duração da luta contínua (as mesmas 5 do trabalho): reusa as
 * chaves de `ui.work.dur_*` para não criar chaves novas só para o resumo. */
const DURATION_LABEL: Record<number, string> = { 360: 'ui.work.dur_6h', 180: 'ui.work.dur_3h', 60: 'ui.work.dur_1h', 30: 'ui.work.dur_30m', 15: 'ui.work.dur_15m' };
const durationLabel = (minutes: number) => t(DURATION_LABEL[minutes] ?? 'ui.work.dur_6h');

/** Caçar em telas (0.6.33, protótipo aprovado pelo Pablo em 10/12/2026): a
 * caçada se divide em 3 telas para enxugar o conteúdo — lista de regiões,
 * monstros da região e preparação em tela cheia (nunca pop-up) + confirmação.
 * A postura saiu do topo da Caçar e vive na preparação; o painel de início
 * da luta contínua (`fightSetupPanel`, 0.6.31) e o `fightTarget` saíram com
 * ela. Mecânica e save não mudam: a luta continua pré-simulada e a luta
 * contínua segue as regras do Lote 2. */
function huntView(c: Character, ui: UiState) {
  if (ui.huntPrep) return huntPrepView(c, ui);
  const region = ui.huntRegion ? REGIONS.find((r) => r.id === ui.huntRegion) : undefined;
  if (region) return huntRegionView(c, region);
  return huntRegionsView(c);
}
/** Tela 1 — Regiões: as 9 regiões agrupadas por cidade, cada card com
 * banner, nome, faixa de nível, nº de monstros e o cadeado com o motivo
 * (nível ou viagem). Tocar abre a tela da região; região bloqueada abre em
 * prévia (arte visível, selo, botões desabilitados). */
function huntRegionsView(c: Character) {
  const blocked = huntBlock(c);
  const active = !c.idleFight ? '' : fightActivePanel(c);
  const group = (city: City) => `<h3 class="city-group">${city}</h3><div class="regions">${REGIONS.filter((r) => r.city === city).map((r) => { const lock = regionLock(c, r); return `<button type="button" class="region-card ${lock ? 'locked' : ''}" data-hunt-region="${r.id}">${art(`IMG_REGION_${r.id.toUpperCase()}`, 'swords', 'region-thumb')}<span class="region-info"><b>${regionName(r.id)}</b><small>${t('ui.hunt.level_range', { min: r.min, max: r.max })} · ${t('ui.hunt.monster_count', { count: r.monsters.length })}</small></span>${lock ? `<span class="region-lock">${icon('lock')} ${esc(lock)}</span>` : ''}</button>`; }).join('')}</div>`;
  return `${banner('IMG_BANNER_HUNT', t('ui.hunt.kicker', { city: c.city }), t('ui.hunt.title'), t('ui.hunt.text'), 'swords', 'hunt')}${vitals(c)}${blocked ? `<p class="warning">${blocked}</p>` : ''}${active}${(['Verena', 'Kaelis', 'Zarik'] as City[]).map(group).join('')}`;
}
/** Tela 2 — Monstros da região: só os monstros dela, em cards horizontais
 * no celular, com Lutar e Luta contínua alinhados na base. Sem postura
 * aqui. Região bloqueada mostra a arte, o selo e os botões desabilitados;
 * região de outra cidade mostra o aviso de viagem com o botão para a cidade. */
function huntRegionView(c: Character, r: (typeof REGIONS)[number]) {
  const blocked = huntBlock(c);
  const fightBlocked = fightStartBlock(c);
  const active = !c.idleFight ? '' : fightActivePanel(c);
  const lock = regionLock(c, r);
  const monsterCard = (m: (typeof REGIONS)[number]['monsters'][number]) => {
    const cd = m.boss ? bossCooldownLeft(c) : 0;
    const eligible = isContinuousFightTarget(m.id);
    const seal = lock ? `<span>${icon('lock')} ${esc(lock)}</span>` : cd > 0 ? `<span>${icon('lock')} ${t('ui.hunt.boss_cooldown', { time: formatCooldown(cd) })}</span>` : '';
    const buttons = lock || cd > 0 ? '' : `<div class="row"><button class="btn small primary" data-prep-monster="${esc(m.id)}" data-prep-mode="single" ${off(blocked)}>${icon('swords')} ${t('ui.hunt.fight')}</button>${eligible ? `<button class="btn small" data-prep-monster="${esc(m.id)}" data-prep-mode="continuous" ${off(fightBlocked)}>${icon('swords')} ${t('ui.hunt.fight_continuous')}</button>` : ''}</div>`;
    return `<article class="monster ${m.boss ? 'boss' : ''}">${art(monsterArt(m.id), m.boss ? 'crown' : 'skull', 'square')}<div class="monster-info"><b>${monsterName(m.id)}</b><small>${m.boss ? t('ui.hunt.boss_level', { level: m.level }) : t('ui.hunt.level', { level: m.level })}${m.species && m.element ? ` · ${t('ui.hunt.species_element', { species: speciesName(m.species), element: elementName(m.element) })}` : ''}</small>${scoutLine(m, r)}</div>${seal}${buttons}</article>`;
  };
  return `<div class="prep-head"><button class="btn small ghost" data-hunt-back="regions">← ${t('ui.hunt.regions')}</button></div>${art(`IMG_REGION_${r.id.toUpperCase()}`, 'swords', 'region')}<div class="region-head"><h1>${regionName(r.id)}</h1><p>${r.city} · ${t('ui.hunt.level_range', { min: r.min, max: r.max })} · ${t('ui.hunt.monster_count', { count: r.monsters.length })}</p></div>${lock && r.city !== c.city ? `<p class="warning">${t('ui.hunt.travel_hint', { city: c.city, regionCity: r.city })}</p><div class="row"><button class="btn small primary" data-page="cidade">${t('ui.hunt.prep_go_city')}</button></div>` : ''}${blocked ? `<p class="warning">${blocked}</p>` : ''}${active}<div class="monsters">${r.monsters.map(monsterCard).join('')}</div>`;
}
/** Kit do monstro no reconhecimento (cartas de monstros, GDD 0.6.41): as
 * cartas da espécie que ele acessa, com o valor real contextual contra o
 * herói (postura atual aplicada, selo do modificador) e a fórmula abaixo;
 * o próximo degrau bloqueado aparece com o gate. Sem espécie (examinador
 * humano/duelista), sem painel — o deck dele é de classe. */
function monsterKitPanel(c: Character, m: (typeof REGIONS)[number]['monsters'][number], r: (typeof REGIONS)[number] | undefined, posture: ReturnType<typeof battlePostureOf>) {
  const accessible = accessibleMonsterCards(m);
  if (!accessible.length) return '';
  const foe = buildMonster(m, r, 20, () => 0.5);
  const hero = playerFighter(c, m, posture);
  const locked = nextLockedMonsterCards(m);
  const cards = accessible.map((card) => gameCard(card, '', 'kit', true, { values: cardValues(card, foe, hero), element: m.element, variant: 'frame' })).join('');
  const lockedLine = locked.map((card) => `<p class="hint">${icon('lock')} ${esc(t('ui.hunt.kit_locked', { level: card.level, card: cardName(card.id) }))}</p>`).join('');
  return panel(t('ui.hunt.kit_title'), `<p class="hint">${t('ui.hunt.kit_hint')}</p><div class="kit-cards">${cards}</div>${lockedLine}`);
}
/** Tela 3 — Preparação da luta, em TELA CHEIA (nunca pop-up): reconhecimento
 * do alvo, modo (única/contínua), duração da contínua, postura, presets de
 * deck e companheira, com o botão de continuar fixo no fim. A confirmação
 * vive em `huntConfirmView`. Chefes não têm modo contínuo: o seletor some
 * e o modo é sempre única. */
function huntPrepView(c: Character, ui: UiState) {
  const prep = ui.huntPrep!;
  let found;
  try { found = findMonsterById(prep.monster); } catch { return huntRegionsView(c); }
  const { monster: m, region: r } = found;
  if (ui.huntConfirm) return huntConfirmView(c, ui, m, r);
  const continuous = isContinuousFightTarget(m.id);
  const mode = continuous ? prep.mode : 'single';
  const posture = battlePostureOf(c);
  const blocked = mode === 'continuous' ? fightStartBlock(c) : huntBlock(c);
  const tile = (cls: string, ic: string, label: string, val: string) => `<div class="fc-tile ${cls}"><small>${icon(ic, 'fc-ico')}${label}</small><b>${val}</b></div>`;
  const durations = [360, 180, 60, 30, 15];
  return `<div class="prep-head"><button class="btn small ghost" data-hunt-back="region">← ${r ? regionName(r.id) : t('ui.hunt.back')}</button><h1>${t('ui.hunt.prep_title')}</h1></div>
  ${panel(t('ui.hunt.prep_target'), `<div class="fc-head">${art(monsterArt(m.id), 'swords', 'thumb', false)}<div class="fc-who"><b>${monsterName(m.id)}</b><small>${m.boss ? t('ui.hunt.boss_level', { level: m.level }) : t('ui.hunt.level', { level: m.level })}${m.species && m.element ? ` · ${t('ui.hunt.species_element', { species: speciesName(m.species), element: elementName(m.element) })}` : ''}</small></div></div>${r ? scoutLine(m, r) : ''}${m.drop ? `<small>${t('ui.hunt.scout_drop', { item: itemName(m.drop) })}</small>` : ''}<div class="fc-tiles two">${tile('gold', 'coin', t('ui.currency.gold'), fmt(goldReward(m)))}${tile('xp', 'spark', 'XP', fmt(xpReward(m)))}</div>`, '', 'fightcard')}
  ${monsterKitPanel(c, m, r, posture)}
  ${panel(t('ui.hunt.prep_mode_title'), `${continuous ? `<div class="tabs" role="group" aria-label="${t('ui.hunt.prep_mode_title')}"><button type="button" data-prep-mode="single" class="${mode === 'single' ? 'active' : ''}" aria-pressed="${mode === 'single'}">${t('ui.hunt.prep_mode_single')}</button><button type="button" data-prep-mode="continuous" class="${mode === 'continuous' ? 'active' : ''}" aria-pressed="${mode === 'continuous'}">${t('ui.hunt.fight_continuous')}</button></div>` : `<p class="hint">${t('ui.hunt.prep_mode_single')}</p>`}${mode === 'continuous' ? `<p class="warning">${t('ui.hunt.fight_no_safety')}</p><label>${t('ui.work.duration')}<select id="fight-duration">${durations.map((d) => `<option value="${d}" ${prep.duration === d ? 'selected' : ''}>${t(DURATION_LABEL[d])}</option>`).join('')}</select></label>` : ''}`)}
  ${panel(t('ui.hunt.posture_title'), `<div class="tabs" role="group" aria-label="${t('ui.hunt.posture_title')}">${BATTLE_POSTURES.map((p) => `<button type="button" data-battle-posture="${p}" class="${posture === p ? 'active' : ''}" aria-pressed="${posture === p}">${t('ui.hunt.posture_' + p)}</button>`).join('')}</div><p class="hint">${t('ui.hunt.posture_' + posture + '_desc')}</p>`)}
  ${deckPresetPanel(c)}
  ${prepCompanionPicker(c)}
  <button class="btn primary huge prep-cta" data-prep-continue="1" ${off(blocked)}>${t('ui.hunt.prep_continue')}</button>${blocked ? `<p class="hint">${esc(blocked)}</p>` : ''}`;
}
/** Escolha da companheira na preparação (0.6.33): botões compactos com
 * retrato e nome — "Nenhuma" + as 6 Waifus, as bloqueadas desabilitadas com
 * o requisito. A ativa mostra passiva e intervenção abaixo, para a escolha
 * ser informada sem sair da tela. Os handlers são os mesmos da aba
 * Companheira (`data-waifu` / `data-waifu-remove`), sem duplicar lógica. */
function prepCompanionPicker(c: Character) {
  const active = c.waifu;
  const w = active ? WAIFUS.find((x) => x.id === active) : undefined;
  const buttons = [`<button type="button" class="prep-waifu ${!active ? 'active' : ''}" data-waifu-remove="1">${t('ui.hunt.prep_companion_none')}</button>`, ...WAIFUS.map((x) => { const unlocked = isWaifuUnlocked(c, x.id); return `<button type="button" class="prep-waifu ${active === x.id ? 'active' : ''}" data-waifu="${x.id}" ${off(!unlocked)}>${art(waifuSkinArtId(c, x.id), 'heart', 'thumb')}<span><b>${esc(waifuName(x.id))}</b><small>${esc(classLabel(x.gameClass))}${unlocked ? '' : ` · ${icon('lock')} ${esc(waifuUnlock(x.id))}`}</small></span></button>`; })];
  const detail = w ? `<p><b>${t('ui.hero.waifu_passive')}:</b> ${esc(waifuPassive(w.id))}</p><p><b>${t('ui.hero.waifu_intervention')}:</b> ${esc(waifuIntervention(w.id))}</p>` : '';
  return panel(t('ui.deck.tab_companion'), `<div class="prep-waifus">${buttons.join('')}</div>${detail}`);
}
/** Confirmação da luta (0.6.33): o resumo das escolhas — alvo, região, modo
 * (e duração), postura, deck e companheira — e o botão que entra na luta
 * (`data-action="confirm-fight"`): arena na luta única, sequência na
 * contínua. O botão fica desabilitado com o motivo quando a luta não pode
 * começar (o handler revalida antes de iniciar). */
function huntConfirmView(c: Character, ui: UiState, m: (typeof REGIONS)[number]['monsters'][number], r: (typeof REGIONS)[number] | undefined) {
  const prep = ui.huntPrep!;
  const mode = isContinuousFightTarget(m.id) ? prep.mode : 'single';
  const posture = battlePostureOf(c);
  const blocked = mode === 'continuous' ? fightStartBlock(c) : huntBlock(c);
  const row = (label: string, value: string) => `<div class="line"><div><b>${label}</b></div><strong>${value}</strong></div>`;
  return `<div class="prep-head"><button class="btn small ghost" data-prep-back="1">← ${t('ui.hunt.back')}</button><h1>${t('ui.hunt.prep_confirm_title')}</h1></div>
  ${panel(t('ui.hunt.prep_confirm_title'), `<div class="prep-summary">${row(t('ui.hunt.prep_target'), `${esc(monsterName(m.id))} · ${t('ui.hunt.level', { level: m.level })}`)}${r ? row(t('ui.hunt.prep_region'), esc(regionName(r.id))) : ''}${row(t('ui.hunt.prep_mode'), mode === 'continuous' ? `${t('ui.hunt.fight_continuous')} · ${durationLabel(prep.duration)}` : t('ui.hunt.prep_mode_single'))}${row(t('ui.hunt.posture_title'), t('ui.hunt.posture_' + posture))}${row(t('ui.nav.deck'), t('ui.hunt.prep_deck_cards', { count: c.deck.length }))}${row(t('ui.deck.tab_companion'), c.waifu ? esc(waifuName(c.waifu)) : t('ui.hunt.prep_companion_none'))}</div>`)}
  <button class="btn primary huge" data-action="confirm-fight" ${off(blocked)}>${icon('swords')} ${mode === 'continuous' ? t('ui.hunt.fight_start') : t('ui.hunt.fight')}</button>${blocked ? `<p class="hint">${esc(blocked)}</p>` : ''}`;
}

/** Placar da luta contínua em andamento (Lote 3): relógio, lutas, ouro, XP,
 * drops, HP/Mana e o botão de encerrar manual (recebe o que as lutas
 * completas já renderam). */
function fightActivePanel(c: Character) {
  const f = c.idleFight!;
  const head = `<div class="fc-head">${art(monsterArt(f.monster), 'swords', 'thumb', false)}<div class="fc-who"><b>${monsterName(f.monster)}<i class="fc-live" aria-hidden="true"></i></b></div></div>`;
  return panel(t('ui.hunt.fight_active_title'), `${head}<div id="fight-timer">${fightTimer(c)}</div><button class="btn ghost danger fc-stop" data-action="stop-fight">${t('ui.hunt.fight_stop')}</button><p class="hint fc-hint">${t('ui.hunt.fight_stop_hint')}</p>`, f.city, 'fightcard');
}

/** Relógio/placar da luta contínua (Lote 3) — espelho do `workTimer`;
 * atualizado a cada segundo pelo `tick()` em `main.ts` (`#fight-timer`). */
export function fightTimer(c: Character) {
  if (!c.idleFight) return '';
  const r = previewFight(c);
  const total = c.idleFight.duration * 60_000;
  const left = Math.max(0, c.idleFight.startedAt + total - Date.now());
  const next = r.done ? left : Math.max(0, c.idleFight.startedAt + (r.fights + 1) * CYCLE_MS - Date.now());
  const clock = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const drops = r.drops.length ? r.drops.map((d) => `<span class="fc-chip">${d.qty}× ${itemName(d.id)}</span>`).join('') : `<span class="fc-chip none">${t('fight.drops_none')}</span>`;
  const done = Math.round(pct(total - left, total));
  const cyc = r.done ? 100 : pct(CYCLE_MS - next, CYCLE_MS);
  const tile = (cls: string, ic: string, label: string, val: string, bar = '') => `<div class="fc-tile ${cls}"><small>${icon(ic, 'fc-ico')}${label}</small><b>${val}</b>${bar}</div>`;
  const meter = (cls: string, v: number, max: number) => `<div class="fc-bar ${cls}"><i style="width:${pct(v, max)}%"></i></div>`;
  return `<div class="fc-hero" style="--p:${done}"><div class="fc-ring"><div class="fc-clock">${clock(left)}</div><small>${done}%</small></div></div>
<div class="fc-next"><span>${t('ui.hunt.fight_next', { time: clock(next) })}</span><div class="meter-line"><i style="width:${cyc}%"></i></div></div>
<div class="fc-tiles">${tile('', 'swords', t('ui.stats.fights'), `${r.fights}<em>/${r.total}</em>`)}${tile('', 'star', t('ui.stats.wins'), `${r.wins}`)}${tile('gold', 'coin', t('ui.currency.gold'), fmt(r.gold))}${tile('xp', 'spark', 'XP', fmt(r.xp))}${tile('mp', 'drop', manaUnit(), fmt(r.mana), meter('mp', r.mana, c.maxMana))}${tile('hp', 'heart', 'HP', fmt(r.hp), meter('hp', r.hp, c.maxHp))}</div>
<div class="fc-drops"><small>${t('ui.ifa.drops')}</small><div>${drops}</div></div>`;
}

/** Trabalho em telas (0.6.46, v3 aprovada pelo Pablo em 13/12/2026 a
 * partir da proposta dele): uma coisa por tela, poucos cards por tela —
 * principal (só o essencial), Evento em tela cheia de decisão, Evento
 * resolvido, Detalhes e Encerrar com confirmação. Mesma direção da Caçar
 * em telas (0.6.33). Mecânica, tempos e recompensas não mudam: os valores
 * vêm do estado real (`previewWork`/`eventChoices`/`endWorkPreview`) e o
 * XP é sempre rotulado "XP do herói" — o nível é global e único. */
const workClock = (ms: number) => { const s = Math.ceil(Math.max(0, ms) / 1000); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
/** Bloco dinâmico da tela principal do Trabalho; atualizado a cada segundo
 * pelo `tick()` em `main.ts` (`#work-timer`). Um relógio só (tempo total
 * restante), progresso do ciclo atual e ganhos garantidos numa linha —
 * sem a grade que misturava ganho acumulado com saldo atual. */
export function workTimer(c: Character) {
  if (!c.idle) return '';
  const r = previewWork(c);
  const total = c.idle.duration * 60_000;
  const left = Math.max(0, c.idle.startedAt + total - Date.now());
  const next = Math.max(0, c.idle.startedAt + (r.cycles + 1) * CYCLE_MS - Date.now());
  const cyclePct = r.done ? 100 : Math.round(pct(CYCLE_MS - next, CYCLE_MS));
  const current = Math.min(r.total, r.cycles + 1);
  return `<div class="clock">${workClock(left)}</div>
  <div class="meter-line" role="progressbar" aria-valuenow="${cyclePct}" aria-valuemin="0" aria-valuemax="100" aria-label="${t('ui.work.cycle_progress', { pct: cyclePct })}"><i style="width:${cyclePct}%"></i></div>
  <p class="work-cycle-line"><b>${t('ui.work.cycle_of', { cycle: current, total: r.total })}</b> · ${t('ui.work.cycle_progress', { pct: cyclePct })} · ${t('ui.work.next_cycle', { time: workClock(next) })}</p>
  <div class="work-gains"><small>${t('ui.work.guaranteed')}</small><b>${icon('leaf')} ${r.items}x ${itemName(r.item)} · +${r.xp} ${t('ui.work.hero_xp')}</b><small>${t('ui.work.guaranteed_hint')}</small></div>
  <div class="work-vitals">${bar('hp', r.hp, c.maxHp)}${bar('mp', r.mana, c.maxMana)}</div>`;
}
/** Linhas de consequência de uma opção do evento, em valores reais
 * (ícone + texto, nunca só cor — proposta §3.3). Compartilhadas pela tela
 * de decisão e pelo resumo "Evento resolvido". */
export function workChoiceLines(ch: WorkEventChoices, choice: 'safe' | 'bold' | 'keep' | 'trade'): string[] {
  const lines: string[] = [];
  if (ch.kind === 'bad' && (choice === 'safe' || choice === 'bold')) {
    const o = ch[choice];
    lines.push(o.hpLoss ? `− ${t('ui.work.cons_hp_loss', { loss: fmt(o.hpLoss), from: fmt(ch.hp), to: fmt(o.hpAfter) })}` : `✓ ${t('ui.work.cons_hp_none')}`);
    lines.push(o.manaLoss ? `− ${t('ui.work.cons_mana_loss', { loss: o.manaLoss, from: fmt(ch.mana), to: fmt(o.manaAfter), cycle: ch.cycleMana })}` : `− ${t('ui.work.cons_mana_cycle', { from: fmt(ch.mana), to: fmt(o.manaAfter), cycle: ch.cycleMana })}`);
    lines.push(choice === 'safe'
      ? `− ${t('ui.work.cons_xp_lost', { xp: ch.cycleXp })}`
      : `+ ${t('ui.work.cons_xp_bonus', { xp: o.xpGain, base: ch.cycleXp })}`);
    lines.push(`✓ ${t('ui.work.cons_items_kept')}`);
    return lines;
  }
  if (ch.kind === 'good' && (choice === 'keep' || choice === 'trade')) {
    const o = ch[choice];
    if (choice === 'keep') lines.push(`+ ${t('ui.work.cons_items_extra', { extra: o.extra, item: itemName(ch.item) })}`);
    lines.push(`+ ${t('ui.work.cons_xp_gain', { xp: o.xpGain })}`);
    lines.push(`− ${t('ui.work.cons_mana_cycle', { from: fmt(ch.mana), to: fmt(o.manaAfter), cycle: ch.cycleMana })}`);
    lines.push(`✓ ${t('ui.work.cons_hp_none')}`);
    return lines;
  }
  return lines;
}
/** Tela de decisão do mini evento (proposta §3, prioridade máxima): a tela
 * inteira é a decisão — categoria, narrativa, consequência potencial,
 * "Como deseja reagir?" e cada opção como bloco próprio com significado,
 * consequências em valores reais e resumo de uma linha. */
function workEventView(c: Character, ch: WorkEventChoices) {
  const bad = ch.kind === 'bad';
  const potential = bad
    ? t('ui.work.event_potential_bad', { effects: [ch.potential.hpLoss && `${fmt(ch.potential.hpLoss)} HP`, ch.potential.mana && `${ch.potential.mana} ${manaUnit()}`].filter(Boolean).join(', ') })
    : t('ui.work.event_potential_good', { extra: ch.keep.extra });
  const option = (choice: 'safe' | 'bold' | 'keep' | 'trade', primary: boolean) => `
    <article class="work-option ${primary ? 'primary' : ''}">
      <h3>${t('ui.work.choice_' + choice)}</h3>
      <p>${t('ui.work.choice_' + choice + '_meaning')}</p>
      <ul class="work-cons">${workChoiceLines(ch, choice).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <p class="work-summary"><b>${t('ui.work.summary_label')}:</b> ${t('ui.work.summary_' + choice)}</p>
      <button class="btn ${primary ? 'primary' : ''} huge" data-action="resolve-work-event" data-choice="${choice}">${t('ui.work.choice_' + choice)}</button>
    </article>`;
  return `<div class="prep-head"><h1>${t('ui.work.event_kicker')}</h1></div>
  ${panel(eventName(ch.eventId), `
    <p class="work-event-seal ${bad ? 'bad' : 'good'}">${icon(bad ? 'skull' : 'spark')} ${t('ui.work.event_kicker')} · ${t(bad ? 'ui.work.event_negative' : 'ui.work.event_positive')} · ${t('ui.work.cycle_of', { cycle: ch.cycle, total: ch.total })}</p>
    <p class="work-narrative">${esc(eventNarrative(ch.eventId))}</p>
    <p class="warning">${esc(potential)}</p>
    <p class="hint">${t('ui.work.event_pending_hint')}</p>
    <h3 class="work-react">${t('ui.work.event_react')}</h3>
    <div class="work-options">${bad ? option('safe', true) + option('bold', false) : option('keep', true) + option('trade', false)}</div>`, c.idle!.city, 'work-event')}`;
}
/** Resumo pós-escolha (proposta §3.4): confirma a decisão e o que foi
 * aplicado antes de voltar à tela principal. */
function workResolvedView(c: Character, ui: UiState) {
  const r = ui.workResolved!;
  return `<div class="prep-head"><h1>${t('ui.work.resolved_title', { event: eventName(r.eventId) })}</h1></div>
  ${panel(t('ui.work.resolved_title', { event: eventName(r.eventId) }), `
    <p class="work-narrative">${t(r.decisionKey)}</p>
    <ul class="work-cons">${r.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    <p class="hint">${t('ui.work.resolved_continue_text')}</p>
    <button class="btn primary huge" data-work-continue="1">${t('ui.work.continue')}</button>`, c.idle?.city ?? c.city, 'work-event')}`;
}
/** Detalhes do trabalho (proposta §2.2 + §4): produção detalhada, condição
 * do personagem, condições e histórico — fora da tela principal. */
function workDetailsView(c: Character) {
  const idle = c.idle!;
  const r = previewWork(c);
  const tier = TIERS[idle.city];
  const posture = idle.posture ?? 'balanced';
  const row = (label: string, value: string) => `<div class="line"><div><b>${label}</b></div><strong>${value}</strong></div>`;
  const history = r.events.length
    ? `<ul class="work-cons">${[...new Set(r.events)].map((id) => `<li>${r.events.filter((x) => x === id).length}x ${esc(eventLine(idle.profession, id, posture))}</li>`).join('')}</ul>`
    : `<p class="hint">${t('ui.work.history_none')}</p>`;
  return `<div class="prep-head"><button class="btn small ghost" data-work-screen="main">← ${t('ui.work.back')}</button><h1>${t('ui.work.details_title')}</h1></div>
  ${panel(t('ui.work.production'), `<div class="prep-summary">
    ${row(t('ui.work.per_cycle'), t('ui.work.per_cycle_value', { items: tier.items.join('–'), item: itemName(r.item), xp: tier.xp, mana: tier.mana }))}
    ${row(t('ui.work.accumulated'), `${r.items}x ${itemName(r.item)} · +${r.xp} ${t('ui.work.hero_xp')}`)}
    ${row(t('ui.work.cycles_label'), `${r.cycles}/${r.total}`)}
  </div><p class="hint">${t('ui.work.guaranteed_hint')}</p>`)}
  ${panel(t('ui.work.condition'), `<div class="work-vitals">${bar('hp', r.hp, c.maxHp)}${bar('mp', r.mana, c.maxMana)}</div>`)}
  ${panel(t('ui.work.conditions'), `<div class="prep-summary">
    ${row(t('ui.work.posture'), t('ui.work.posture_' + posture))}
    ${row(t('ui.work.state'), t(r.pendingEvent ? 'ui.work.state_paused' : 'ui.work.state_working'))}
  </div><p class="hint">${t('ui.work.posture_' + posture + '_desc')}</p>`)}
  ${panel(t('ui.work.history'), history)}`;
}
/** Confirmação de encerramento (proposta §5): prévia exata das recompensas
 * dos ciclos completos e o que fica para trás, antes de confirmar. */
function workEndView(c: Character) {
  const p = endWorkPreview(c)!;
  return `<div class="prep-head"><button class="btn small ghost" data-work-screen="main">← ${t('ui.work.back')}</button><h1>${t('ui.work.end_title')}</h1></div>
  ${panel(t('ui.work.end_title'), `
    <p>${t('ui.work.end_text', { total: p.total })}</p>
    <div class="prep-summary">
      <div class="line"><div><b>${t('ui.work.end_cycles', { cycles: p.cycles, total: p.total })}</b></div></div>
      <div class="line"><div><b>${t('ui.work.end_rewards', { items: p.items, item: itemName(p.item), xp: p.xp })}</b></div></div>
    </div>
    <ul class="work-cons">
      ${p.done ? '' : `<li>${t('ui.work.end_lose_cycle')}</li>`}
      ${p.pendingEvent ? `<li>${t('ui.work.end_lose_event')}</li>` : ''}
      ${p.remaining > 0 && !p.done ? `<li>${t('ui.work.end_lose_remaining', { remaining: p.remaining })}</li>` : ''}
    </ul>
    <div class="row work-end-actions">
      <button class="btn ghost" data-work-screen="main">${t('ui.work.cancel')}</button>
      <button class="btn primary" data-action="stop-work">${t('ui.work.end_confirm')}</button>
    </div>`, c.idle!.city)}`;
}
function workView(c: Character, ui: UiState) {
  const tier = TIERS[c.city];
  const jobs = Object.entries(JOBS);
  if (!c.idle) {
    return `${banner('IMG_BANNER_WORK', t('ui.work.kicker', { city: c.city }), t('ui.work.title'), t('ui.work.banner_text', { mana: tier.mana, items: tier.items.join('–'), xp: tier.xp }), 'leaf', 'work')}${vitals(c)}
  ${panel(t('ui.work.choose'), `<div class="pick-grid five">${jobs.map(([n, j], i) => `<label class="pick boon"><input type="radio" name="profession" value="${n}" ${i ? '' : 'checked'}>${art(jobId(n), 'leaf', 'thumb')}<b>${professionName(n)}</b><small>${itemName(j.items[c.city])}</small></label>`).join('')}</div><label>${t('ui.work.posture')}</label><div class="pick-grid three">${(['cautious', 'balanced', 'ambitious'] as WorkPosture[]).map((p, i) => `<label class="pick boon"><input type="radio" name="posture" value="${p}" ${i === 1 ? 'checked' : ''}><b>${t('ui.work.posture_' + p)}</b><small>${t('ui.work.posture_' + p + '_desc')}</small></label>`).join('')}</div><label>${t('ui.work.duration')}<select id="duration"><option value="360">${t('ui.work.dur_6h')}</option><option value="180">${t('ui.work.dur_3h')}</option><option value="60">${t('ui.work.dur_1h')}</option><option value="30">${t('ui.work.dur_30m')}</option><option value="15">${t('ui.work.dur_15m')}</option></select></label><button class="btn primary huge" data-action="start-work">${icon('leaf')} ${t('ui.work.start')}</button>`)}`;
  }
  // Evento pendente interrompe para a tela de decisão; o resumo da escolha
  // anterior vem antes dele (se outro evento já esperava no ciclo seguinte).
  if (ui.workResolved) return workResolvedView(c, ui);
  const pending = eventChoices(c);
  if (pending) return workEventView(c, pending);
  if (ui.workScreen === 'details') return workDetailsView(c);
  if (ui.workScreen === 'end') return workEndView(c);
  return panel(t('ui.work.working', resolveParams({ profession: c.idle.profession })), `
    <p class="hint">${t('ui.work.activity.' + c.idle.profession)}${c.idle.owner === 'clone' ? ` ${t('ui.work.clone_working')}` : ''}</p>
    <div id="work-timer">${workTimer(c)}</div>
    <div class="row work-main-actions">
      <button class="btn" data-work-screen="details">${t('ui.work.details')}</button>
      <button class="btn ghost danger" data-work-screen="end">${t('ui.work.stop')}</button>
    </div>`, c.idle.city, 'work-main');
}

/** Linha do alvo do contrato (Opção 2, Fase 4): por espécie ou elemento, o
 * requisito é a espécie/elemento, não o nome exato do monstro. */
export const contractTargetLine = (x: Contract) =>
  x.kind === 'deliver'
    ? t('ui.guild.deliver_target', resolveParams({ amount: x.amount, target: x.target }))
    : x.species
      ? t('ui.guild.kill_species', resolveParams({ amount: x.amount, species: x.species }))
      : x.element
        ? t('ui.guild.kill_element', resolveParams({ amount: x.amount, element: x.element }))
        : t('ui.guild.kill_target', resolveParams({ amount: x.amount, target: x.target }));

/** Pessoas na Guilda (Skins, 0.6.36): Mina e Elowen como NPCs, cada uma
 * com as missões das skins dela — aceitar, acompanhar o progresso e
 * concluir para desbloquear a skin. O texto da missão é literal do
 * protótipo; o contador por trás usa a mecânica mapeada (vitórias manuais
 * com ela equipada, vitórias na região, chefe com ela). */
function guildPeopleView(c: Character) {
  const npcs = (['mina', 'elowen'] as const).map((id) => {
    const w = WAIFUS.find((x) => x.id === id)!;
    const unlocked = isWaifuUnlocked(c, id);
    const missions = missionsOfWaifu(id).map((m) => {
      const done = isSkinUnlocked(c, id, m.skinId);
      const accepted = isSkinMissionAccepted(c, m.id);
      const progress = skinMissionProgress(c, m.id);
      const status = done
        ? `<span class="tag">${t('ui.skins.mission_done')}</span>`
        : accepted
          ? `<div class="meter-line"><i style="width:${pct(progress, m.amount)}%"></i></div><small>${progress}/${m.amount} · ${t('ui.skins.mission_progress')}</small>`
          : '';
      const action = done
        ? `<button class="btn small primary" data-skin-view="${id}:${m.skinId}">${t('ui.skins.mission_view_skin')}</button>`
        : accepted
          ? `<button class="btn small primary" data-skin-mission-complete="${m.id}" ${off(progress < m.amount)}>${t('ui.skins.mission_complete')}</button>`
          : `<button class="btn small primary" data-skin-mission-accept="${m.id}" ${off(!unlocked)}>${t('ui.skins.mission_accept')}</button>`;
      return `<article class="quest skin-mission ${done ? 'done' : ''}"><header><div><b>${esc(skinMissionTitle(m.id))}</b><em>${t('ui.skins.mission_reward', { name: skinName(id, m.skinId) })}</em><small>${esc(skinMissionText(m.id))}</small></div><span class="chip">${t(`ui.skins.difficulty_${m.difficulty}`)}</span></header>${status}<div class="row">${action}</div></article>`;
    }).join('');
    return `<article class="waifu-card npc-card"><div class="waifu-art">${art(waifuSkinArtId(c, id), 'heart', 'portrait')}</div><div class="waifu-body"><div class="waifu-head"><b>${esc(waifuName(id))}</b></div><small>${esc(waifuTitle(id))} · ${esc(classLabel(w.gameClass))} · ${t('ui.guild.people_stays', { city: w.city })}</small><p>${esc(t(`ui.guild.people_say_${id}`))}</p><p class="hint">${t('ui.guild.people_offer')}</p></div></article><div class="quests">${missions}</div>`;
  }).join('');
  return panel(t('ui.guild.people_title'), `<p class="hint">${t('ui.guild.people_hint')}</p>${npcs}`);
}

function guildView(c: Character, ui: UiState) {
  if (c.guildRank === 'Sem registro') return `${banner('IMG_BANNER_GUILD', t('ui.guild.kicker'), t('ui.guild.title'), t('ui.guild.text'), 'flag', 'guild')}${panel(t('ui.guild.register_title'), `<p class="hint">${t('ui.guild.register_text')}</p><button class="btn primary huge" data-action="register-guild" ${off(c.level < 1 || c.city !== 'Verena')}>${t('ui.guild.register_btn')}</button>`)}${heroBook(ui.lineage)}`;
  const p = nextPromotion(c);
  const entries = board(c);
  const elsewhere = c.contracts.filter((a) => !entries.some((e) => e.contract.id === a.id));
  /** Abas da Guilda (Skins, 0.6.36): o quadro de contratos e as Pessoas
   * na Guilda (NPCs com as missões das skins). */
  const tab = ui.guildTab === 'people' ? 'people' : 'board';
  const guildTabs = `<div class="tabs" role="tablist" aria-label="${t('ui.guild.title')}"><button data-guild-tab="board" class="${tab === 'board' ? 'active' : ''}" aria-pressed="${tab === 'board'}">${t('ui.guild.people_board')}</button><button data-guild-tab="people" class="${tab === 'people' ? 'active' : ''}" aria-pressed="${tab === 'people'}">${t('ui.guild.people_title')}</button></div>`;
  const head = `${banner('IMG_BANNER_GUILD', t('ui.guild.kicker'), t('ui.guild.title'), t('ui.guild.active', { active: c.contracts.length, limit: contractLimit(c) }), 'flag', 'guild')}
  ${guildTabs}`;
  if (tab === 'people') return `${head}
  ${guildPeopleView(c)}
  ${heroBook(ui.lineage)}`;
  return `${head}
  <section class="plate rank-${c.guildRank}"><strong>${c.guildRank}</strong>${art(`IMG_EMBLEM_RANK_${c.guildRank}`, 'flag', 'thumb')}<div><span class="kicker">${t('ui.guild.plate')}</span><h2>${esc(c.name)}</h2><p>${fmt(c.guildMerit)} PMG · ${c.seals} ${t('ui.currency.seals')}</p>${p ? `<div class="meter-line"><i style="width:${pct(c.guildMerit, p.merit)}%"></i></div>` : ''}</div></section>
  ${p ? panel(t('ui.guild.exam', { rank: p.rank }), `<p class="hint">${t('ui.guild.exam_text', resolveParams({ level: p.level, merit: fmt(p.merit), opponent: p.exam, benefit: p.benefit }))}</p><button class="btn primary" data-exam="${p.exam}" ${off(!p.ready || huntBlock(c))}>${icon('swords')} ${t('ui.guild.exam_btn')}</button>`) : ''}
  <div class="row"><button class="btn small" data-action="refresh-board" ${off(c.gold < refreshFee(c))}>${icon('coin')} ${t('ui.guild.refresh', { fee: refreshFee(c) })}</button></div>
  <div class="quests">${entries.map(({ contract: x, active, done }) => `<article class="quest ${done ? 'done' : ''}"><header><span class="seal">${x.rank}</span><div><b>${contractName(x.id)}</b><em>${contractCategoryLabel(categoryOf(x))}</em><small>${contractTargetLine(x)}</small></div></header>${active ? `<div class="meter-line"><i style="width:${pct(progressOf(c, x.id), x.amount)}%"></i></div><small>${progressOf(c, x.id)}/${x.amount}</small>` : ''}<div class="chips"><span class="chip">${x.gold} ${t('ui.currency.gold')}</span><span class="chip">${x.xp} XP</span><span class="chip">${x.merit} PMG</span>${x.seals ? `<span class="chip">${x.seals} ${t('ui.currency.seals')}</span>` : ''}</div><div class="row">${done ? `<span class="tag">${t('ui.guild.done_rotation')}</span>` : active ? `<button class="btn small ghost" data-abandon="${x.id}">${t('ui.guild.abandon')}</button><button class="btn small primary" data-claim="${x.id}" ${off(progressOf(c, x.id) < x.amount)}>${t('ui.guild.claim')}</button>${categoryOf(x) === 'duelo_escolta' && progressOf(c, x.id) < x.amount ? `<button class="btn small primary" data-duel="${esc(x.target)}" ${off(huntBlock(c))}>${icon('swords')} ${t('ui.guild.duel')}</button>` : ''}` : `<button class="btn small primary" data-accept="${x.id}" ${off(c.contracts.length >= contractLimit(c))}>${t('ui.guild.accept')}</button>`}</div></article>`).join('') || panel(t('ui.guild.empty_board'), `<p class="hint">${t('ui.guild.empty_board_text')}</p>`)}</div>
  ${elsewhere.length ? panel(t('ui.guild.other_cities'), elsewhere.map((a) => `<div class="line"><div><b>${contractName(a.id)}</b><small>${contractById(a.id).city} · ${progressOf(c, a.id)}/${contractById(a.id).amount}</small></div><button class="btn small ghost" data-abandon="${a.id}">${t('ui.guild.abandon')}</button></div>`).join('')) : ''}
  ${panel(t('ui.guild.scrolls'), `<div class="services">${SCROLLS.map((s) => `<button class="service" data-scroll="${s.id}" ${off(c.seals < s.cost)}>${art(itemId(s.item), 'spark', 'thumb')}<b>${itemName(s.item)}</b><small>${scrollLabel(s.id)} · ${s.cost} ${t('ui.currency.seals')}</small></button>`).join('')}</div>`, `${c.seals} ${t('ui.currency.seals')}`)}
  ${heroBook(ui.lineage)}`;
}

/** Arena da luta no passo atual da reprodução (0.6.26, batalha polida):
 * sem Pular (só Fugir); chip permanente da companheira
 * com o estado Pronta/Usada; destaque da intervenção (retrato grande sobre
 * a arena no passo marcado com `waifu`); carta jogada sem o rótulo
 * `IMG_CARD_*`; animações por passo (o HTML é recriado a cada passo, então as
 * animações de um passo só — avanço, tremor, dano flutuante, virada da
 * carta — repetem sozinhas; o balanço contínuo usa a fase em `--bob-phase`
 * para não reiniciar do zero a cada passo).
 * Ajustes (0.6.27): a barreira vem do `Frame` (`shield`/`shieldBroke` — o
 * valor aparece no herói enquanto durar e a quebra tem efeito próprio); o
 * crítico vem do `Frame` (`crit` — número maior, dourado, com o selo
 * CRÍTICO!); o chip separa a passiva (sempre ativa) do estado da
 * intervenção ("Intervenção pronta/usada"); a intervenção entra como uma carta jogada
 * (`waifu-card-play` sobre o fundo escurecido); e o botão Log abre a tela
 * só do log, com o histórico completo organizado por turno.
 * Notas de arena (0.6.30): o mini-log saiu da tela da luta (o log continua
 * só na tela do Log, pelo botão Log); as cartas do turno aparecem lado a
 * lado (uma de cada lado) e uma faixa fixa mostra a última carta de cada
 * lado; o botão Estatísticas abre o comparativo jogador × oponente
 * calculado dos `Frame`s; na vitória da caça normal, "Lutar novamente"
 * refaz a luta contra o mesmo monstro e "Voltar a Caçar" fecha a arena. */
export function arena(r: Replay) {
  // Correção 0.6.45 (teste ao vivo do Pablo): quando a intervenção da
  // Waifu zera o HP do oponente, o quadro dela é o ÚLTIMO da luta — e o
  // resultado e o destaque renderizavam juntos, com a reprodução já
  // parada e a guarda de clique da 0.6.44 bloqueando até o Continuar:
  // batalha travada com o overlay sobre a vitória. A reprodução ganha um
  // passo extra só nesse caso: o último quadro mostra o destaque pelo
  // tempo normal (2×, `playReplay`) e o passo seguinte mostra o
  // resultado, já sem destaque. Vale para qualquer desfecho com quadro
  // final da Waifu. `step` pode passar do total de quadros nesse passo
  // final, então o quadro exibido é limitado ao último.
  const shownStep = Math.min(r.step, r.frames.length);
  const frame = r.frames[shownStep - 1];
  const before = r.frames[shownStep - 2];
  const done = r.step >= r.frames.length + (r.frames[r.frames.length - 1]?.waifu ? 1 : 0);
  const card = frame?.card ? CARD_BY_ID.get(frame.card) : undefined;
  const defense = !!card && cardKind(card) === 'defense';
  const waifu = r.waifu ? WAIFUS.find((w) => w.id === r.waifu) : undefined;
  // Contagem da próxima intervenção (ritmo novo, 0.6.32): a Waifu age nos
  // múltiplos do `interval`; o chip mostra "Pronta" no turno em que ela vai
  // agir e "em N turnos" nos outros. Se ela já agiu neste turno (o quadro
  // com a marca já apareceu na reprodução), a próxima é no turno +
  // intervalo. A Elowen só age com HP < 30%: se o turno do intervalo é o
  // atual e o HP exibido não está abaixo de 30%, ela não vem — a próxima é
  // no intervalo seguinte. O destaque da intervenção continua durando o
  // dobro (2x) a cada vez que ela age (`playReplay`, em `main.ts`).
  const waifuTurnsLeft = (() => {
    if (!waifu) return 0;
    const turn = frame?.turn ?? 1;
    const acted = r.frames.slice(0, r.step).some((f) => f.turn === turn && f.waifu);
    let next = Math.ceil(turn / waifu.interval) * waifu.interval;
    if (acted) next = turn + waifu.interval;
    if (waifu.lowHp && next === turn && (frame?.hp[0] ?? r.start[0].hp) >= r.start[0].maxHp * 0.3) next += waifu.interval;
    return next - turn;
  })();
  const waifuFrame = frame?.waifu ? WAIFUS.find((w) => w.id === frame.waifu) : undefined;
  const bobPhase = (r.step * 1300) % 2600;
  const fighter = (i: 0 | 1, image: string, glyph: string) => {
    const s = r.start[i];
    const hp = frame ? frame.hp[i] : s.hp;
    const prev = before ? before.hp[i] : s.hp;
    const delta = frame ? hp - prev : 0;
    const acting = frame && (frame.side === 'player' ? 0 : 1) === i;
    // A barreira vem do `Frame` (maior escudo ativo do lado), não do tipo
    // da carta do passo: a carta de defesa só acenderia o brilho no passo
    // em que é jogada, mas a barreira existe — e absorve dano — nos passos
    // seguintes, quando a carta da vez é o ataque do inimigo. O tipo da
    // carta fica como reserva, para o passo da jogada sem `shield`.
    const shieldVal = frame?.shield?.[i] ?? 0;
    const shielded = shieldVal > 0 || (i === 0 && defense && frame?.side === 'player');
    // A barreira quebrou no alvo do passo (o outro lado de quem agiu).
    const broke = !!frame?.shieldBroke && ((frame.side === 'player' ? 1 : 0) === i);
    const crit = !!frame?.crit && delta < 0;
    return `<div class="fighter ${acting ? 'acting' : ''} ${delta < 0 ? 'hit' : ''} ${shielded ? 'shielded' : ''} ${broke ? 'shield-broke' : ''} ${crit ? 'crit-hit' : ''}" style="--bob-phase:-${bobPhase}ms">${art(image, glyph, 'portrait')}${shieldVal > 0 ? `<span class="shield-badge">${icon('shield')} ${t('ui.arena.barrier', { value: fmt(Math.floor(shieldVal)) })}</span>` : ''}${delta ? `<span class="float ${delta < 0 ? 'neg' : 'pos'} ${crit ? 'crit' : ''}">${delta > 0 ? '+' : ''}${fmt(delta)}</span>` : ''}${crit ? `<span class="crit-label">${t('ui.arena.crit')}</span>` : ''}${broke ? `<span class="break-label">${t('ui.arena.barrier_broken')}</span>` : ''}<b>${esc(s.name)}</b>${bar('hp', hp, s.maxHp, prev)}${bar('mp', frame ? frame.mana[i] : s.mana, s.maxMana)}</div>`;
  };
  const chip = waifu ? `<button type="button" class="waifu-chip ${waifuTurnsLeft === 0 ? 'ready' : 'used'}" data-waifu-say="${waifu.id}" aria-label="${esc(waifuName(waifu.id))}">${art(skinArtId(waifu.id, r.waifuSkin ?? 'padrao'), 'heart')}<div class="waifu-chip-body"><b>${esc(waifuName(waifu.id))}</b><small><span class="waifu-passive-label">${t('ui.arena.waifu_passive')}</span> ${esc(waifuPassive(waifu.id))}</small></div><span class="tag waifu-state">${waifuTurnsLeft === 0 ? t('ui.arena.waifu_intervention_ready') : t('ui.arena.waifu_intervention_in', { count: waifuTurnsLeft })}</span></button>` : '';
  // A intervenção entra como uma carta jogada: retrato, nome e habilidade
  // deslizando/virando no centro; o fundo escurecido (`.waifu-spotlight`)
  // fica só como pano de fundo da carta.
  const spotlight = !done && waifuFrame ? `<div class="waifu-spotlight" role="status"><div class="waifu-card-play"><span class="kicker">${t('ui.arena.waifu_intervention')}</span>${art(skinArtId(waifuFrame.id, r.waifuSkin ?? 'padrao'), 'heart', 'portrait')}<b>${esc(waifuName(waifuFrame.id))}</b><p>${esc(waifuIntervention(waifuFrame.id))}</p></div></div>` : '';
  const lineClass = (f: Frame) => [f.waifu ? 'waifu-line' : '', f.crit ? 'crit-line' : '', f.shieldBroke ? 'break-line' : ''].filter(Boolean).join(' ');
  // Tela só do log (`data-replay="log"`): o histórico completo da luta,
  // organizado por turno, com intervenção, crítico e barreira quebrada
  // marcados. A reprodução pausa enquanto ela está aberta (`playReplay`).
  if (r.log) {
    const byTurn = new Map<number, Frame[]>();
    for (const f of r.frames) { const list = byTurn.get(f.turn) ?? []; list.push(f); byTurn.set(f.turn, list); }
    return `<div class="battle-log"><h2>${t('ui.arena.log_title')}</h2>${[...byTurn.entries()].map(([turn, fs]) => `<h3>${t('ui.arena.turn', { turn })}</h3>${fs.map((f) => `<p class="${lineClass(f)}">${esc(f.text)}</p>`).join('')}`).join('') || `<p class="hint">${t('ui.arena.starting')}</p>`}<div class="row center"><button class="btn small primary" data-replay="log">${t('ui.arena.log_close')}</button></div></div>`;
  }
  // Tela de Estatísticas (notas de arena, GDD 0.6.30): comparativo jogador ×
  // oponente calculado dos `Frame`s por `fightStats` — nenhum número é
  // inventado. A reprodução pausa enquanto ela está aberta (`playReplay`,
  // como o log).
  if (r.stats) {
    const s = fightStats(r.frames, r.start);
    const row = (label: string, a: number | string, b: number | string) => `<tr><th>${esc(label)}</th><td>${typeof a === 'number' ? fmt(a) : esc(a)}</td><td>${typeof b === 'number' ? fmt(b) : esc(b)}</td></tr>`;
    return `<div class="battle-stats"><h2>${t('ui.arena.stats_title')}</h2><table><thead><tr><th></th><th>${esc(r.start[0].name)}</th><th>${esc(r.start[1].name)}</th></tr></thead><tbody>
      ${row(t('ui.arena.stats_damage_dealt'), s.player.damageDealt, s.enemy.damageDealt)}
      ${row(t('ui.arena.stats_damage_taken'), s.player.damageTaken, s.enemy.damageTaken)}
      ${row(t('ui.arena.stats_barriers'), s.player.barriersUsed, s.enemy.barriersUsed)}
      ${row(t('ui.arena.stats_barrier_value'), s.player.barrierAbsorbed, s.enemy.barrierAbsorbed)}
      ${row(t('ui.arena.stats_crits'), s.player.crits, s.enemy.crits)}
      ${row(t('ui.arena.stats_cards'), s.player.cardsPlayed, s.enemy.cardsPlayed)}
      ${row(t('ui.arena.stats_waifu'), s.player.waifuInterventions, '—')}
      </tbody></table><p class="stats-turns">${t('ui.arena.stats_turns')}: ${fmt(s.turns)}</p><div class="row center"><button class="btn small primary" data-replay="stats">${t('ui.arena.log_close')}</button></div></div>`;
  }
  // Cartas lado a lado (notas de arena, GDD 0.6.30): as cartas do turno
  // atual, uma de cada lado, e a faixa fixa com a última carta de cada lado.
  // Só contam os passos já exibidos (`step`), para a faixa não revelar a
  // próxima jogada antes da hora.
  const shown = r.frames.slice(0, r.step);
  const lastCard = (side: 'player' | 'enemy') => [...shown].reverse().find((f) => f.side === side && f.card);
  const turnCard = (side: 'player' | 'enemy') => [...shown].reverse().find((f) => f.side === side && f.card && f.turn === (frame?.turn ?? 0));
  const anyCard = (id?: string) => (id ? CARD_BY_ID.get(id) ?? MONSTER_CARD_BY_ID.get(id) : undefined);
  const foeElement = findMonsterById(r.monster).monster.element;
  const lastCardSlot = (side: 'player' | 'enemy', label: string) => {
    const f = lastCard(side);
    const c = anyCard(f?.card);
    return `<div class="last-card ${side}"><span class="last-card-side">${esc(label)}</span>${c ? gameCard(c, '', 'last', true, { values: f?.cardValues, element: side === 'enemy' ? foeElement : undefined, variant: 'battle', mini: true }) : `<div class="last-card-none"><b>—</b><small>${t('ui.arena.last_cards_none')}</small></div>`}</div>`;
  };
  const lastCards = `<div class="last-cards"><span class="last-cards-title">${t('ui.arena.last_cards')}</span>${lastCardSlot('player', t('ui.arena.stats_you'))}${lastCardSlot('enemy', t('ui.arena.stats_foe'))}</div>`;
  const turnCardSlot = (side: 'player' | 'enemy', label: string) => {
    const f = turnCard(side);
    const c = anyCard(f?.card);
    return `<div class="turn-card ${side}"><span class="turn-card-side">${esc(label)}</span>${c ? gameCard(c, '', 'played', true, { values: f?.cardValues, element: side === 'enemy' ? foeElement : undefined, variant: 'battle' }) : art('IMG_CARD_BACK', 'spark', 'card-back')}</div>`;
  };
  const turnCards = `<div class="turn-cards">${turnCardSlot('player', t('ui.arena.stats_you'))}${turnCardSlot('enemy', t('ui.arena.stats_foe'))}</div>`;
  const title = { victory: t('ui.arena.victory'), defeat: t('ui.arena.defeat'), draw: t('ui.arena.draw'), fled: t('ui.arena.fled') }[r.outcome];
  // Fim de luta (notas de arena, GDD 0.6.30): na vitória da caça normal,
  // dois botões — "Lutar novamente" (mesmo monstro, mesma postura e deck
  // salvos) e "Voltar a Caçar". No chefe o botão de revanche nem aparece
  // (o cooldown global de 12 h é do Lote 2); com bloqueio (HP/Mana),
  // o botão fica desabilitado com o motivo. Nos outros desfechos — derrota,
  // empate, fuga, exame ou duelo — só "Voltar a Caçar".
  const rematch = r.rematch ?? '';
  const canRematch = r.outcome === 'victory' && (r.kind ?? 'hunt') === 'hunt' && rematch !== 'boss';
  const endButtons = canRematch
    ? `<button class="btn primary" data-replay="again" ${off(rematch)} ${rematch ? `title="${esc(rematch)}"` : ''}>${t('ui.arena.fight_again')}</button><button class="btn" data-close>${t('ui.arena.continue')}</button>`
    : `<button class="btn primary huge" data-close>${t('ui.arena.continue')}</button>`;
  return `<div class="turn">${t('ui.arena.turn', { turn: frame?.turn ?? 0 })}</div>${chip}<div class="versus">${fighter(0, avatarOf(r.avatar).image, 'hero')}<span class="vs">VS</span>${fighter(1, monsterArt(r.monster), findMonsterById(r.monster).monster.boss ? 'crown' : 'skull')}</div>
  ${lastCards}
  <div class="play ${frame?.side ?? ''}">${done ? `<div class="result ${r.outcome}">${art(`IMG_RESULT_${r.outcome.toUpperCase()}`, 'swords', 'wide cover')}<h2>${title}</h2>${r.summary.map((x) => `<p>${esc(x)}</p>`).join('')}</div>${turnCards}` : turnCards}</div>
  <p class="narration">${frame ? esc(frame.text) : t('ui.arena.starting')}</p>
  ${done ? `<div class="row center"><button class="btn small" data-replay="log">${t('ui.arena.log')}</button><button class="btn small" data-replay="stats">${t('ui.arena.stats')}</button>${endButtons}</div>` : `<div class="row center"><button class="btn small ghost" data-replay="flee">${t('ui.arena.flee')}</button><button class="btn small" data-replay="stats">${t('ui.arena.stats')}</button><button class="btn small" data-replay="log">${t('ui.arena.log')}</button></div>`}${spotlight}`;
}

const ACTION_LABEL: Record<string, string> = { inventario: 'ui.action.inventory', cidade: 'ui.action.city', personagem: 'ui.action.character', deck: 'ui.action.deck', guilda: 'ui.action.guild', ajustes: 'ui.action.settings', cacar: 'ui.action.hunt' };
function modalView(c: Character | null, ui: UiState) {
  if (!ui.modal) return '';
  const wrap = (body: string, cls = '') => `<div class="backdrop"><section class="modal ${cls}" role="dialog" aria-modal="true"><button class="modal-close" data-close aria-label="${t('ui.modal.close')}">×</button>${body}</section></div>`;
  if (ui.modal === 'settings') return wrap(`<h2>${t('ui.settings.title')}</h2>${languagePicker()}${themePicker(ui)}<div class="row">${c ? `<button class="btn" data-action="backup">${t('ui.settings.export')}</button>` : ''}<label class="btn file-btn">${t('ui.settings.import')}<input type="file" id="import-save" accept=".json,application/json"></label></div>${c ? `<button class="btn ghost danger" data-action="reset">${t('ui.settings.delete')}</button>` : ''}`);  if (ui.modal === 'goddess') return wrap(`${art('IMG_GODDESS_PORTRAIT', 'spark', 'square goddess')}<h2>${t('ui.create.goddess.lore.title')}</h2><p>${t('ui.create.goddess.lore.p1')}</p><p>${t('ui.create.goddess.lore.p2')}</p><p>${t('ui.create.goddess.lore.p3')}</p>`, 'goddess');  if (ui.modal.startsWith('avatar:')) { const a = avatarOf(ui.modal.slice('avatar:'.length)); const card = AVATAR_CARD[a.id]; return wrap(`<h2>${t(AVATAR_LABEL[a.id])}</h2>${art(a.image, 'hero', 'portrait')}<p class="avatar-title"><b>${t(card.title)}</b></p><p>${t(card.p1)}</p><p>${t(card.p2)}</p><div class="row"><button type="button" class="btn primary" data-choose-avatar="${a.id}">${t('ui.create.avatar.choose')}</button></div>`, 'avatar-card'); }  if (!c) return '';
  /** Banner de lore da Waifu (0.6.32, como a carta da Deusa): retrato grande,
   * nome + título, classe · cidade · desbloqueio, lore exclusiva, passiva +
   * intervenção, afinidade e Escolher/Remover. Fecha só no × e no Escape,
   * como o modal da Deusa. */
  if (ui.modal.startsWith('waifu:')) {
    const w = WAIFUS.find((x) => x.id === ui.modal.slice('waifu:'.length));
    if (!w) return '';
    const lore = waifuLore(w.id);
    const affinity = affinityOf(c, w.id);
    const isActive = c.waifu === w.id;
    const unlocked = isWaifuUnlocked(c, w.id);
    return wrap(`<h2>${esc(waifuName(w.id))}</h2>${art(waifuSkinArtId(c, w.id), 'heart', 'portrait')}<p class="avatar-title"><b>${esc(waifuTitle(w.id))}</b></p><p class="waifu-chips"><span class="chip">${esc(waifuRole(w.id))}</span><span class="chip">${esc(classLabel(w.gameClass))}</span><span class="chip">${esc(w.city)}</span><span class="chip">${esc(waifuUnlock(w.id))}</span></p><p><small>${t('ui.skins.current', { name: skinName(w.id, waifuSkinOf(c, w.id)) })}</small></p><p>${esc(lore[0])}</p><p>${esc(lore[1])}</p><p><b>${t('ui.hero.waifu_passive')}:</b> ${esc(waifuPassive(w.id))}</p><p><b>${t('ui.hero.waifu_intervention')}:</b> ${esc(waifuIntervention(w.id))}</p><p><small><span class="hearts">${waifuHearts(affinity)}</span> ${waifuAffinityText(c, w.id, isActive)}</small></p><div class="row">${unlocked ? (isActive ? `<button class="btn small" data-waifu-remove="1">${t('ui.hero.waifu_remove')}</button>` : `<button type="button" class="btn primary" data-waifu="${w.id}">${t('ui.hero.waifu_choose')}</button>`) : `<button class="btn small" disabled>${t('ui.hero.waifu_locked')} — ${esc(waifuUnlock(w.id))}</button>`}</div>`, 'waifu-card');
  }
  if (ui.modal === 'wallet') return wrap(`<h2>${t('ui.wallet.title')}</h2><div class="purse">${icon('coin')}<strong>${fmt(c.gold)}</strong><small>${t('ui.wallet.purse', { seals: c.seals })}</small></div><h3>${t('ui.wallet.recent')}</h3>${c.transactions.map((x) => `<div class="line"><div><b>${x.key ? esc(t(x.key, resolveParams(x.params))) : esc(x.label)}</b><small>${date(x.at)}</small></div><strong class="${x.amount >= 0 ? 'positive' : 'negative'}">${x.amount >= 0 ? '+' : ''}${fmt(x.amount)}</strong></div>`).join('')}`);
  if (ui.modal === 'notices') {
    // Filtro por id neutro (o valor da categoria é o ID interno e nunca é
    // renderizado); o rótulo visível vem da chave de tradução.
    const CATEGORY_FILTERS: { id: string; category: NoticeCategory | null; key: string }[] = [
      { id: 'all', category: null, key: 'ui.notices.all' },
      { id: 'work', category: 'work', key: 'ui.notices.cat_work' },
      { id: 'guild', category: 'guild', key: 'ui.notices.cat_guild' },
      { id: 'character', category: 'character', key: 'ui.notices.cat_character' },
      { id: 'system', category: 'system', key: 'ui.notices.cat_system' },
    ];
    const active = CATEGORY_FILTERS.find((f) => f.id === ui.filter) ?? CATEGORY_FILTERS[0];
    const list = c.notices.filter((n) => !active.category || n.category === active.category);
    return wrap(`<h2>${t('ui.notices.title')}</h2><div class="tabs">${CATEGORY_FILTERS.map((f) => `<button data-filter="${f.id}" class="${ui.filter === f.id ? 'active' : ''}">${t(f.key)}</button>`).join('')}</div><div class="row"><button class="btn small" data-action="read-all">${t('ui.notices.read_all')}</button><button class="btn small ghost" data-action="clear-read">${t('ui.notices.clear_read')}</button></div>${list.map((n) => `<article class="notice p${n.priority} ${n.read ? 'read' : ''}"><p>${esc(noticeText(n))}</p>${n.key.startsWith('work.') && n.key !== 'work.event' && n.key !== 'work.event_pending' ? `<details><summary>${t('ui.notices.view_summary')}</summary><p>${esc(t('work.details', resolveParams(n.params)))}</p></details>` : n.key.startsWith('fight.') ? `<details><summary>${t('ui.notices.view_summary')}</summary><p>${esc(t('fight.details', resolveParams(n.params)))}</p></details>` : ''}<small>${date(n.at)}</small><div class="row">${n.read ? '' : `<button class="btn small ghost" data-read="${n.id}">${t('ui.notices.mark_read')}</button>`}${n.action ? `<button class="btn small primary" data-goto="${n.action}" data-notice="${n.id}">${t(ACTION_LABEL[n.action])}</button>` : ''}</div></article>`).join('') || `<p class="hint">${t('ui.notices.none')}</p>`}`, 'drawer');
  }
  return ui.replay ? wrap(`<div id="arena">${arena(ui.replay)}</div>`, 'battle') : '';
}

export function page(c: Character | null, ui: UiState) {
  const views: Record<string, (c: Character, ui: UiState) => string> = { personagem: characterView, deck: deckView, inventario: inventoryView, cidade: cityView, cacar: huntView, trabalhar: workView, guilda: guildView };
  const nav = NAV.map(([id, g]) => `<button class="${ui.page === id ? 'active' : ''}" data-page="${id}">${icon(g)}<span>${t(NAV_LABEL[id])}</span></button>`).join('');
  return `${topbar(c, ui)}<div class="layout ${c ? '' : 'solo'}">${c ? `<nav class="nav">${nav}</nav>` : ''}<main class="content">${c ? (views[ui.page] ?? characterView)(c, ui) : createView(ui.lineage, ui)}<footer>${t('ui.footer', { version: VERSION, revision: GDD_REVISION })}</footer></main></div>${ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : ''}${modalView(c, ui)}${cardDetailView(ui)}`;
}
