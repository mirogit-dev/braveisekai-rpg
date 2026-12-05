import type { Card, Character, City, GameClass, GoddessBonus, NoticeAction, NoticeCategory, Params } from './types';
import cards from '../data/cards.json';

export const CLASS_LABELS: Record<GameClass, string> = { magical: 'Mágica', physical: 'Física', blessed: 'Abençoada', renegade: 'Renegada' };
export const GODDESS: Record<GoddessBonus, { name: string; description: string }> = {
  wealth: { name: 'A Riqueza', description: '+15% de chance de drops de monstros e +12% de ouro em contratos da Guilda.' },
  divine_power: { name: 'O Poder Divino', description: '+15% de dano real contra monstros e +5% contra chefes.' },
  worker: { name: 'O Trabalhador', description: '+15% de itens na coleta, +10% de defesa contra NPCs e +12% de ouro ao vender.' },
};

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

export function createCharacter(i: { name: string; sex: Character['sex']; avatar: string; gameClass: GameClass; goddessBonus: GoddessBonus }): Character {
  const hp = maxHpFor(i.gameClass, 0);
  const mana = maxManaFor(i.gameClass, 0);
  return {
    id: crypto.randomUUID(), name: i.name.trim(), sex: i.sex, avatar: i.avatar, age: 18,
    level: 0, xp: 0, gold: 50, seals: 0, hp, maxHp: hp, mana, maxMana: mana,
    power: 0, resistance: 0, luck: 0, freeAttributePoints: 10,
    gameClass: i.gameClass, goddessBonus: i.goddessBonus, deck: [], createdAt: Date.now(), city: 'Verena',
    inventory: [], notices: [], transactions: [{ label: 'Bênção inicial', amount: 50, at: Date.now() }],
    guildRank: 'Sem registro', guildMerit: 0, contracts: [], contractsDone: {}, activeEffects: [],
  };
}

export function addCardToDeck(deck: string[], id: string, level: number) {
  const card = CARD_BY_ID.get(id);
  if (!card) throw Error('Carta não encontrada.');
  if (card.level > level) throw Error(`Desbloqueia no nível ${card.level}.`);
  if (deck.length >= 20) throw Error('O deck já possui 20 cartas.');
  if (deck.filter((x) => x === id).length >= 5) throw Error('Limite de 5 cópias por carta.');
  return [...deck, id];
}
export const removeCardFromDeck = (deck: string[], index: number) => deck.filter((_, n) => n !== index);

export const attributeCap = (level: number) => Math.min(100, level + 10);
export function spendAttributePoint(c: Character, a: 'power' | 'resistance' | 'luck') {
  if (c.freeAttributePoints <= 0) throw Error('Sem pontos livres.');
  if (c[a] >= attributeCap(c.level)) throw Error('Limite do atributo para seu nível atingido.');
  return { ...c, [a]: c[a] + 1, freeAttributePoints: c.freeAttributePoints - 1 };
}

/** Curva provisória: o GDD define a meta (4 a 8 meses até o nível 100), mas não a fórmula. */
export const xpToNext = (level: number) => Math.floor(100 + level * level * 35 + level * 120);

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
  return { character: notice(n, 'level.up', 'Personagem', 2, { level: n.level, levels, cards }, 'personagem'), levels };
}

export function addGold(c: Character, amount: number, label: string): Character {
  return { ...c, gold: Math.max(0, c.gold + amount), transactions: [{ label, amount, at: Date.now() }, ...c.transactions].slice(0, 20) };
}

/** Guarda somente chave e parâmetros (exigência multi-língua do GDD). Mantém as 50 mais recentes. */
export function notice(c: Character, key: string, category: NoticeCategory, priority: 1 | 2 | 3, params?: Params, action?: NoticeAction): Character {
  return { ...c, notices: [{ id: crypto.randomUUID(), key, category, priority, params, action, read: false, at: Date.now() }, ...c.notices].slice(0, 50) };
}
/** "Limpar lidas": notificações não lidas (inclusive críticas) permanecem. */
export const clearReadNotices = (c: Character): Character => ({ ...c, notices: c.notices.filter((n) => !n.read) });

export function effectBonus(c: Character, stat: 'ATK' | 'XP' | 'Sorte', now = Date.now()) {
  return c.activeEffects.filter((e) => e.stat === stat && e.endsAt > now).reduce((a, e) => a + e.value, 0);
}
export function expireEffects(c: Character, now = Date.now()): Character {
  const gone = c.activeEffects.filter((e) => e.endsAt <= now);
  if (!gone.length) return c;
  let n: Character = { ...c, activeEffects: c.activeEffects.filter((e) => e.endsAt > now) };
  for (const e of gone) n = notice(n, 'effect.expired', 'Sistema', 1, { name: e.name }, 'inventario');
  return n;
}

export function addItem(c: Character, name: string, category: string, qty: number, value: number): Character {
  const found = c.inventory.find((i) => i.name === name);
  const inventory = found
    ? c.inventory.map((i) => (i === found ? { ...i, quantity: i.quantity + qty } : i))
    : [...c.inventory, { id: slug(name), name, category, quantity: qty, value }];
  return { ...c, inventory };
}
export const countItem = (c: Character, name: string) => c.inventory.find((i) => i.name === name)?.quantity ?? 0;
export function removeItem(c: Character, name: string, qty: number): Character {
  if (countItem(c, name) < qty) throw Error(`Faltam itens: ${qty}x ${name}.`);
  return { ...c, inventory: c.inventory.map((i) => (i.name === name ? { ...i, quantity: i.quantity - qty } : i)).filter((i) => i.quantity > 0) };
}
export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_');

export const CITIES: { name: City; min: number; max: number; desc: string; tavern: string; inn: string }[] = [
  { name: 'Verena', min: 0, max: 35, desc: 'Cidade do Santuário. Templo da Deusa, taverna, hospedaria, mercado e Guilda (Ranks F–D).', tavern: 'O Javali Dourado', inn: 'Descanso da Lua' },
  { name: 'Kaelis', min: 36, max: 70, desc: 'Metrópole das Torres Arcanas. Centro acadêmico e mercante; sem Templo da Deusa.', tavern: 'Cálice Congelado', inn: 'Torre Azul' },
  { name: 'Zarik', min: 71, max: 100, desc: 'Fortaleza da Fronteira Abissal. Exige nível 71 e Rank A na Guilda.', tavern: 'Brasa Viva', inn: 'Refúgio de Ferro' },
];
export const TRAVEL_COST = 100;
export function travelBlock(c: Character, city: City): string {
  const target = CITIES.find((x) => x.name === city)!;
  if (c.idle) return 'Encerre o trabalho antes de viajar.';
  if (c.level < target.min) return `Requer nível ${target.min}.`;
  if (city === 'Zarik' && c.guildRank !== 'A' && c.guildRank !== 'S') return 'Requer Rank A na Guilda.';
  return '';
}
export function serviceCost(c: Character, base: number, inn = false) {
  const rank = ['B', 'A', 'S'].includes(c.guildRank) ? 10 : ['E', 'D', 'C'].includes(c.guildRank) ? 5 : 0;
  return Math.floor((base * (100 - rank - (inn && c.familyDiscount ? 5 : 0))) / 100);
}

export const RECIPES = [
  { name: 'Pão de Viagem', fee: 5, needs: [['Trigo Dourado', 3]] as [string, number][], hp: 0.2, mana: 0, value: 18, text: 'Recupera 20% do HP.' },
  { name: 'Ração de Viagem', fee: 10, needs: [['Flor-de-Orvalho', 2], ['Gel de Slime', 1]] as [string, number][], hp: 0.25, mana: 0.2, value: 30, text: 'Recupera 25% do HP e 20% da Mana.' },
  { name: 'Elixir de Mana', fee: 25, needs: [['Lótus Glacial', 3]] as [string, number][], hp: 0, mana: 0.35, value: 90, text: 'Recupera 35% da Mana.' },
  { name: 'Banquete do Herói', fee: 60, needs: [['Fruto Abissal', 3]] as [string, number][], hp: 0.6, mana: 0.6, value: 260, text: 'Recupera 60% do HP e da Mana.' },
];
export function craft(c: Character, name: string): Character {
  const r = RECIPES.find((x) => x.name === name)!;
  if (c.gold < r.fee) throw Error('Ouro insuficiente.');
  let n = c;
  for (const [item, qty] of r.needs) n = removeItem(n, item, qty);
  return addItem(addGold(n, -r.fee, `Oficina: ${r.name}`), r.name, 'Fabricados', 1, r.value);
}
export function consumeItem(c: Character, name: string): Character {
  const r = RECIPES.find((x) => x.name === name) ?? { hp: 0.25, mana: 0.2 };
  const n = removeItem(c, name, 1);
  return { ...n, hp: Math.min(n.maxHp, n.hp + Math.floor(n.maxHp * r.hp)), mana: Math.min(n.maxMana, n.mana + Math.floor(n.maxMana * r.mana)) };
}
export function sellItem(c: Character, id: string, qty: number): Character {
  const item = c.inventory.find((x) => x.id === id);
  if (!item) return c;
  const amount = Math.min(qty, item.quantity);
  const gold = Math.floor(amount * item.value * (c.goddessBonus === 'worker' ? 1.12 : 1));
  return addGold(removeItem(c, item.name, amount), gold, `Venda: ${amount}x ${item.name}`);
}
export const shortGold = (n: number) =>
  n < 10000 ? n.toLocaleString('pt-BR') : n < 1e6 ? `${(Math.floor(n / 100) / 10).toLocaleString('pt-BR')}k` : `${(Math.floor(n / 1e5) / 10).toLocaleString('pt-BR')}M`;
