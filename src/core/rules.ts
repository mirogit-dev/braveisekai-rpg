import type { ActiveEffect, Card, Character, City, GameClass, GoddessBonus, ItemCategory, NoticeAction, NoticeCategory, Params, Stats } from './types';
import { VERSION } from './version';
import { locale, t } from './i18n';
import { itemName, rankTitleName, recipeText, resolveParams, statLabel } from './data-names';
import cards from '../data/cards.json';

/** Bônus da Deusa: IDs neutros (o nome/descrição exibidos vêm de `data.goddess.*`). */
export const GODDESS_BONUSES: readonly GoddessBonus[] = ['wealth', 'divine_power', 'worker'];

/**
 * HP e Mana no nível 100. O GDD 0.2 define Abençoada (7.500/7.500), Renegada (7.000/7.000)
 * e a Mana da Física (3.500). Os demais valores seguem a ideia de "opostos" e são provisórios.
 */
export const CLASS_RESOURCES: Record<GameClass, { hp: [number, number]; mana: [number, number] }> = {
  magical: { hp: [900, 3500], mana: [600, 10000] },
  physical: { hp: [1200, 10000], mana: [300, 3500] },
  blessed: { hp: [1000, 7500], mana: [500, 7500] },
  renegade: { hp: [1000, 7000], mana: [500, 7000] },
};
const scale = ([start, end]: [number, number], level: number) => Math.round(start + ((end - start) * level) / 100);
export const maxHpFor = (c: GameClass, level: number) => scale(CLASS_RESOURCES[c].hp, level);
export const maxManaFor = (c: GameClass, level: number) => scale(CLASS_RESOURCES[c].mana, level);

export const ALL_CARDS = cards as Card[];
export const CARD_BY_ID = new Map(ALL_CARDS.map((c) => [c.id, c]));
export const getCardsForClass = (c: GameClass) => ALL_CARDS.filter((x) => x.class === 'basic' || x.class === c);

export const emptyStats = (): Stats => ({ fights: 0, wins: 0, losses: 0, draws: 0, fled: 0, bosses: 0, contracts: 0, workCycles: 0, itemsGathered: 0, crafted: 0, goldEarned: 0 });
export const countStats = (c: Character, add: Partial<Stats>): Character => {
  const stats = { ...emptyStats(), ...c.stats };
  for (const k of Object.keys(add) as (keyof Stats)[]) stats[k] += add[k]!;
  return { ...c, stats };
};
export const rankTitle = (rank: Character['guildRank']) => (rank === 'S' ? rankTitleName('s') : rank === 'A' ? rankTitleName('a') : rank === 'C' || rank === 'B' ? rankTitleName('veteran') : '');

export function createCharacter(i: { name: string; sex: Character['sex']; avatar: string; gameClass: GameClass; goddessBonus: GoddessBonus }): Character {
  const hp = maxHpFor(i.gameClass, 0);
  const mana = maxManaFor(i.gameClass, 0);
  return {
    id: crypto.randomUUID(), name: i.name.trim(), sex: i.sex, avatar: i.avatar, age: 18,
    level: 0, xp: 0, gold: 50, seals: 0, hp, maxHp: hp, mana, maxMana: mana,
    power: 0, resistance: 0, luck: 0, freeAttributePoints: 10,
    gameClass: i.gameClass, goddessBonus: i.goddessBonus, deck: [], createdAt: Date.now(), city: 'Verena',
    inventory: [], notices: [], transactions: [{ label: t('wallet.initial'), key: 'wallet.initial', amount: 50, at: Date.now() }],
    guildRank: 'Sem registro', guildMerit: 0, contracts: [], contractsDone: {}, activeEffects: [],
    stats: emptyStats(), seenVersion: VERSION,
  };
}

export function addCardToDeck(deck: string[], id: string, level: number) {
  const card = CARD_BY_ID.get(id);
  if (!card) throw Error(t('core.error.card_not_found'));
  if (card.level > level) throw Error(t('core.error.unlock_level', { level: card.level }));
  if (deck.length >= 20) throw Error(t('core.error.deck_full'));
  if (deck.filter((x) => x === id).length >= 5) throw Error(t('core.error.deck_copies'));
  return [...deck, id];
}
export const removeCardFromDeck = (deck: string[], index: number) => deck.filter((_, n) => n !== index);

export const attributeCap = (level: number) => Math.min(100, level + 10);
export function spendAttributePoint(c: Character, a: 'power' | 'resistance' | 'luck') {
  if (c.freeAttributePoints <= 0) throw Error(t('core.error.no_points'));
  if (c[a] >= attributeCap(c.level)) throw Error(t('core.error.attr_cap'));
  return { ...c, [a]: c[a] + 1, freeAttributePoints: c.freeAttributePoints - 1 };
}

/**
 * Curva de XP (rebalanceada na Beta 0.7): o GDD define a meta (4 a 8 meses
 * até o nível 100), mas não a fórmula. Total 0→100 = 3.590.500 XP.
 * Simulação (luta vs monstro do próprio nível, sem chefes nem contratos):
 * 20 lutas/dia → nível 100 em ~178 dias (~6 meses, meio da meta);
 * 10 lutas/dia + 6 h de trabalho → ~306 dias. Nos dois ritmos o herói
 * chega ao 100 antes dos 504 dias de vida (18→90 anos).
 */
export const xpToNext = (level: number) => Math.floor(100 + level * level * 10 + level * 60);
/** XP total do nível 0 ao 100 (teto usado para validar saves importados). */
export const TOTAL_XP_TO_100 = Array.from({ length: 100 }, (_, l) => xpToNext(l)).reduce((a, b) => a + b, 0);

export function addXp(c: Character, amount: number) {
  const n = { ...c, xp: c.xp + amount };
  let levels = 0;
  while (n.level < 100 && n.xp >= xpToNext(n.level)) {
    n.xp -= xpToNext(n.level);
    n.level++;
    n.freeAttributePoints++;
    levels++;
  }
  if (n.level >= 100) n.xp = 0;
  if (!levels) return { character: n, levels };
  n.maxHp = maxHpFor(n.gameClass, n.level);
  n.maxMana = maxManaFor(n.gameClass, n.level);
  n.hp = n.maxHp;
  n.mana = n.maxMana;
  const cards = getCardsForClass(n.gameClass).filter((x) => x.level > c.level && x.level <= n.level).length;
  return { character: notice(n, 'level.up', 'character', 2, { level: n.level, levels, cards, count: levels }, 'personagem'), levels };
}

export type GoldTx = { key: string; params?: Params };
/** Extrato (Fase 1b): a transação guarda chave + parâmetros (IDs) para ser
 * re-traduzida; `label` fica como texto resolvido no idioma ativo. */
export function addGold(c: Character, amount: number, label: string | GoldTx): Character {
  const tx = typeof label === 'string'
    ? { label }
    : { label: t(label.key, resolveParams(label.params ?? {})), key: label.key, params: label.params };
  const next = { ...c, gold: Math.max(0, c.gold + amount), transactions: [{ ...tx, amount, at: Date.now() }, ...c.transactions].slice(0, 20) };
  return amount > 0 ? countStats(next, { goldEarned: amount }) : next;
}

/** Guarda somente chave e parâmetros (exigência multi-língua do GDD). Mantém as 50 mais recentes. */
export function notice(c: Character, key: string, category: NoticeCategory, priority: 1 | 2 | 3, params?: Params, action?: NoticeAction): Character {
  return { ...c, notices: [{ id: crypto.randomUUID(), key, category, priority, params, action, read: false, at: Date.now() }, ...c.notices].slice(0, 50) };
}
/** "Limpar lidas": notificações não lidas (inclusive críticas) permanecem. */
export const clearReadNotices = (c: Character): Character => ({ ...c, notices: c.notices.filter((n) => !n.read) });

export function effectBonus(c: Character, stat: 'ATK' | 'XP' | 'luck', now = Date.now()) {
  return c.activeEffects.filter((e) => e.stat === stat && e.endsAt > now).reduce((a, e) => a + e.value, 0);
}
export function expireEffects(c: Character, now = Date.now()): Character {
  const gone = c.activeEffects.filter((e) => e.endsAt <= now);
  if (!gone.length) return c;
  let n: Character = { ...c, activeEffects: c.activeEffects.filter((e) => e.endsAt > now) };
  for (const e of gone) n = notice(n, 'effect.expired', 'system', 1, { effect: e.effectId }, 'inventario');
  return n;
}

/** Inventário por ID estável (Fase 4, lote 1): `id` é a chave, `category` é o ID neutro. */
export function addItem(c: Character, id: string, category: ItemCategory, qty: number, value: number): Character {
  const found = c.inventory.find((i) => i.id === id);
  const inventory = found
    ? c.inventory.map((i) => (i === found ? { ...i, quantity: i.quantity + qty } : i))
    : [...c.inventory, { id, category, quantity: qty, value }];
  return { ...c, inventory };
}
export const countItem = (c: Character, id: string) => c.inventory.find((i) => i.id === id)?.quantity ?? 0;
export function removeItem(c: Character, id: string, qty: number): Character {
  if (countItem(c, id) < qty) throw Error(t('core.error.missing_items', { qty, item: itemName(id) }));
  return { ...c, inventory: c.inventory.map((i) => (i.id === id ? { ...i, quantity: i.quantity - qty } : i)).filter((i) => i.quantity > 0) };
}
export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_');

export const CITIES: { name: City; min: number; max: number; tavern: string; inn: string }[] = [
  { name: 'Verena', min: 0, max: 35, tavern: 'O Javali Dourado', inn: 'Descanso da Lua' },
  { name: 'Kaelis', min: 36, max: 70, tavern: 'Cálice Congelado', inn: 'Torre Azul' },
  { name: 'Zarik', min: 71, max: 100, tavern: 'Brasa Viva', inn: 'Refúgio de Ferro' },
];
export const TRAVEL_COST = 100;
export function travelBlock(c: Character, city: City): string {
  const target = CITIES.find((x) => x.name === city)!;
  if (c.idle) return t('core.error.stop_work_travel');
  if (c.idleFight) return t('core.error.stop_fight_travel');
  if (c.level < target.min) return t('core.error.req_level', { level: target.min });
  if (city === 'Zarik' && c.guildRank !== 'A' && c.guildRank !== 'S') return t('core.error.req_rank_a');
  return '';
}
export function serviceCost(c: Character, base: number, inn = false) {
  const rank = ['B', 'A', 'S'].includes(c.guildRank) ? 10 : ['E', 'D', 'C'].includes(c.guildRank) ? 5 : 0;
  return Math.floor((base * (100 - rank - (inn && c.familyDiscount ? 5 : 0))) / 100);
}

/** A receita fabricada é o item: `id` é o slug do nome e `needs` guarda IDs de item. */
export interface Recipe { id: string; name: string; kind: 'food' | 'talisman' | 'package'; fee: number; needs: [string, number][]; value: number; text: string; hp?: number; mana?: number; effect?: { stat: ActiveEffect['stat']; value: number; minutes: number }; }
/** O texto da receita resolve no idioma ativo a cada leitura (`get text()`): RECIPES é
 * construído no import do módulo (sempre em pt-BR, antes do `initLanguage`) e a troca de
 * idioma no jogo só redesenha a tela, sem recarregar a página — um texto resolvido no
 * construtor ficaria em PT para sempre em EN/ES (achado do lote 4). */
const food = (name: string, fee: number, needs: [string, number][], hp: number, mana: number, value: number, textId: string): Recipe => ({ id: slug(name), name, kind: 'food', fee, needs, hp, mana, value, get text() { return recipeText(textId); } });
const talisman = (name: string, fee: number, needs: [string, number][], stat: ActiveEffect['stat'], v: number, minutes: number, value: number): Recipe => ({ id: slug(name), name, kind: 'talisman', fee, needs, value, effect: { stat, value: v, minutes }, get text() { return t('data.recipe.talisman_text', { value: v, suffix: stat === 'luck' ? t('data.recipe.talisman_luck_suffix') : '%', stat: statLabel(stat), minutes }); } });
const pack = (name: string, fee: number, needs: [string, number][], value: number): Recipe => ({ id: slug(name), name, kind: 'package', fee, needs, value, get text() { return t('data.recipe.package_text', { value }); } });
export const RECIPES: Recipe[] = [
  food('Pão de Viagem', 5, [['trigo_dourado', 3]], 0.2, 0, 18, 'pao_de_viagem'),
  food('Ração de Viagem', 10, [['flor_de_orvalho', 2], ['gel_de_slime', 1]], 0.25, 0.2, 30, 'racao_de_viagem'),
  food('Elixir de Mana', 25, [['lotus_glacial', 3]], 0, 0.35, 90, 'elixir_de_mana'),
  food('Banquete do Herói', 60, [['fruto_abissal', 3]], 0.6, 0.6, 260, 'banquete_do_heroi'),
  talisman('Talismã da Fúria', 40, [['presa_de_lobo', 2], ['minerio_de_cobre', 5]], 'ATK', 5, 30, 70),
  talisman('Talismã do Saber', 40, [['couro_leve', 2], ['algodao_macio', 5]], 'XP', 3, 60, 70),
  talisman('Talismã da Fortuna', 40, [['gel_de_slime', 3], ['flor_de_orvalho', 5]], 'luck', 5, 30, 60),
  pack('Pacote Comercial de Verena', 30, [['madeira_de_carvalho', 10], ['algodao_macio', 10], ['couro_leve', 2]], 220),
  pack('Pacote Comercial de Kaelis', 100, [['pinho_prateado', 10], ['la_flor_termica', 10], ['pele_invernal', 2]], 950),
  pack('Pacote Comercial de Zarik', 300, [['ebano_vulcanico', 10], ['seda_ignifuga', 10], ['cinza_demoniaca', 2]], 2400),
];
export const recipeOf = (id: string) => RECIPES.find((x) => x.id === id);
export const isUsable = (id: string) => recipeOf(id)?.kind !== 'package';
export function craft(c: Character, recipeId: string): Character {
  const r = recipeOf(recipeId)!;
  if (c.gold < r.fee) throw Error(t('core.error.no_gold'));
  let n = c;
  for (const [item, qty] of r.needs) n = removeItem(n, item, qty);
  return countStats(addItem(addGold(n, -r.fee, { key: 'wallet.workshop', params: { recipe: r.id } }), r.id, 'fabricados', 1, r.value), { crafted: 1 });
}
/** Ativa um efeito temporário; repetir o mesmo item renova o tempo em vez de acumular. */
export function addEffect(c: Character, effectId: string, stat: ActiveEffect['stat'], value: number, minutes: number, now = Date.now()): Character {
  const endsAt = now + minutes * 60_000;
  // Durante o trabalho, o efeito vale só do momento do uso em diante.
  const idle = c.idle?.buffs && { ...c.idle, buffs: [...c.idle.buffs.map((b) => (b.effectId === effectId ? { ...b, to: Math.min(b.to, now) } : b)), { effectId, stat, value, from: now, to: endsAt }] };
  return { ...c, ...(idle ? { idle } : {}), activeEffects: [...c.activeEffects.filter((e) => e.effectId !== effectId), { effectId, stat, value, endsAt }] };
}
export function consumeItem(c: Character, itemId: string, now = Date.now()): Character {
  if (!isUsable(itemId)) throw Error(t('core.error.item_not_usable'));
  const r = recipeOf(itemId);
  if (!r?.effect) {
    if (c.idle) throw Error(t('core.error.stop_work_eat'));
    if (c.idleFight) throw Error(t('core.error.stop_fight_eat'));
    if (c.hp >= c.maxHp && c.mana >= c.maxMana) throw Error(t('core.error.hp_mana_full'));
  }
  const n = removeItem(c, itemId, 1);
  if (r?.effect) return addEffect(n, r.id, r.effect.stat, r.effect.value, r.effect.minutes, now);
  const hp = r?.hp ?? 0.25, mana = r?.mana ?? 0.2;
  return { ...n, hp: Math.min(n.maxHp, n.hp + Math.floor(n.maxHp * hp)), mana: Math.min(n.maxMana, n.mana + Math.floor(n.maxMana * mana)) };
}
export function sellItem(c: Character, id: string, qty: number): Character {
  const item = c.inventory.find((x) => x.id === id);
  if (!item) return c;
  const amount = Math.min(qty, item.quantity);
  const gold = Math.floor(amount * item.value * (c.goddessBonus === 'worker' ? 1.12 : 1));
  return addGold(removeItem(c, item.id, amount), gold, { key: 'wallet.sale', params: { amount, item: item.id } });
}
/** Abrevia o ouro no idioma ativo (ex.: pt-BR 12,4k · en 12.4k). Sufixos k/M mantidos nos 3 idiomas. */
export const shortGold = (n: number) =>
  n < 10000 ? n.toLocaleString(locale()) : n < 1e6 ? `${(Math.floor(n / 100) / 10).toLocaleString(locale())}k` : `${(Math.floor(n / 1e5) / 10).toLocaleString(locale())}M`;
