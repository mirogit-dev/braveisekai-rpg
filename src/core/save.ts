import type { Character, Lineage, Params, Profession, SaveData } from './types';
import { t } from './i18n';
import { getLanguage, isLanguage } from './i18n';
import { CARD_BY_ID, CITIES, GODDESS, emptyStats, maxHpFor, maxManaFor, slug } from './rules';
import { JOBS } from './work';
import { CONTRACTS, RANKS } from './guild';
const KEY = 'brave-isekai-save';
const BACKUP_KEY = 'brave-isekai-save-v2-backup';

const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

const text = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const oneOf = <T extends string>(v: unknown, options: readonly T[], fallback: T) => (options.includes(v as T) ? (v as T) : fallback);
const safeId = (v: unknown) => (typeof v === 'string' && /^[\w-]+$/.test(v) ? v : crypto.randomUUID());
const STATS = ['ATK', 'XP', 'Sorte'] as const;

const items = (v: unknown) => list(v).filter((x) => typeof x.name === 'string' && num(x.quantity) >= 1).map((x) => ({ id: slug(x.name), name: x.name, category: text(x.category, 'Coletáveis'), quantity: Math.floor(num(x.quantity)), value: Math.max(0, num(x.value)) }));
const notices = (v: unknown) => list(v).filter((x) => typeof x.key === 'string').slice(0, 50).map((x) => ({ ...x, id: safeId(x.id), category: oneOf(x.category, ['Trabalho', 'Guilda & Caça', 'Personagem', 'Sistema'] as const, 'Sistema'), priority: ([1, 2, 3].includes(x.priority) ? x.priority : 1) as 1 | 2 | 3, action: oneOf(x.action, ['inventario', 'cidade', 'personagem', 'deck', 'guilda', 'ajustes', ''] as const, '') || undefined, read: x.read === true, at: num(x.at) }));
const effects = (v: unknown) => list(v).filter((x) => typeof x.name === 'string' && STATS.includes(x.stat)).map((x) => ({ name: x.name, stat: x.stat, value: num(x.value), endsAt: num(x.endsAt) }));
function idleJob(v: any, city: Character['city']): Character['idle'] {
  if (!v || !Object.hasOwn(JOBS, v.profession) || !Number.isFinite(v.startedAt)) return undefined;
  return { profession: v.profession, city: CITIES.some((x) => x.name === v.city) ? v.city : city, startedAt: v.startedAt, duration: Math.min(360, Math.max(15, num(v.duration, 15))), luck: Number.isFinite(v.luck) ? v.luck : undefined, baseHp: Number.isFinite(v.baseHp) ? v.baseHp : undefined, baseMana: Number.isFinite(v.baseMana) ? v.baseMana : undefined, notified: Number.isFinite(v.notified) ? v.notified : undefined, buffs: Array.isArray(v.buffs) ? list(v.buffs).filter((b) => STATS.includes(b.stat)).map((b) => ({ name: text(b.name), stat: b.stat, value: num(b.value), from: num(b.from), to: num(b.to) })) : undefined };
}

/** Rótulos PT conhecidos do extrato → chave + parâmetros (Fase 1b).
 * Transações já migradas (com `key`) passam direto; o que não mapear fica
 * como texto legado (`label` apenas) e continua exibindo em pt-BR. */
const TX_PATTERNS: [RegExp, string, (m: RegExpMatchArray) => Params][] = [
  [/^Bênção inicial$/, 'wallet.initial', () => ({})],
  [/^Vitória: (.+)$/, 'wallet.victory', (m) => ({ monster: m[1] })],
  [/^Penalidade por derrota$/, 'wallet.defeat_penalty', () => ({})],
  [/^Atualização do mural$/, 'wallet.board_refresh', () => ({})],
  [/^Contrato: (.+)$/, 'wallet.contract', (m) => ({ name: m[1] })],
  [/^Herança de (.+)$/, 'wallet.inheritance', (m) => ({ name: m[1] })],
  [/^Oficina: (.+)$/, 'wallet.workshop', (m) => ({ name: m[1] })],
  [/^Venda: (\d+)x (.+)$/, 'wallet.sale', (m) => ({ amount: Number(m[1]), item: m[2] })],
  [/^Viagem para (.+)$/, 'wallet.travel', (m) => ({ city: m[1] })],
  [/^Hospedaria$/, 'wallet.inn', () => ({})],
  [/^Taverna$/, 'wallet.tavern', () => ({})],
];
const migrateTransaction = (x: any) => {
  const label = text(x.label);
  if (typeof x.key === 'string' && x.key) return { label, key: x.key, params: x.params, amount: num(x.amount), at: num(x.at) };
  for (const [re, key, params] of TX_PATTERNS) {
    const m = label.match(re);
    if (m) return { label, key, params: params(m), amount: num(x.amount), at: num(x.at) };
  }
  return { label, amount: num(x.amount), at: num(x.at) };
};

/** Converte saves das versões 0.1/0.2 (e backups importados) para o formato atual. */
export function migrate(data: any): SaveData {
  const old = data?.character;
  if (!old || typeof old.name !== 'string' || !['magical', 'physical', 'blessed', 'renegade'].includes(old.gameClass)) throw Error(t('core.error.bad_save'));
  const level = Math.min(100, Math.max(0, Math.floor(num(old.level))));
  const city = CITIES.some((x) => x.name === old.city) ? old.city : 'Verena';
  const maxHp = maxHpFor(old.gameClass, level), maxMana = maxManaFor(old.gameClass, level);
  const c: Character = {
    ...old,
    id: safeId(old.id), name: old.name.slice(0, 24), sex: oneOf(old.sex, ['Masculino', 'Feminino', 'Outros'] as const, 'Outros'), avatar: text(old.avatar),
    goddessBonus: Object.hasOwn(GODDESS, old.goddessBonus) ? old.goddessBonus : 'wealth',
    level, xp: num(old.xp), gold: num(old.gold), seals: num(old.seals), age: num(old.age, 18), createdAt: num(old.createdAt, Date.now()),
    maxHp, maxMana, hp: Math.min(maxHp, Math.max(1, num(old.hp, maxHp))), mana: Math.min(maxMana, Math.max(0, num(old.mana, maxMana))),
    title: typeof old.title === 'string' ? old.title : undefined, familyDiscount: old.familyDiscount === true,
    power: num(old.power), resistance: num(old.resistance), luck: num(old.luck), freeAttributePoints: num(old.freeAttributePoints),
    city,
    deck: (Array.isArray(old.deck) ? old.deck : []).filter((id: string) => CARD_BY_ID.has(id)).slice(0, 20),
    inventory: items(old.inventory), notices: notices(old.notices), activeEffects: effects(old.activeEffects),
    transactions: list(old.transactions).slice(0, 20).map((x) => migrateTransaction(x)),
    stats: Object.fromEntries(Object.entries(emptyStats()).map(([k]) => [k, num(old.stats?.[k])])) as unknown as Character['stats'],
    guildRank: RANKS.includes(old.guildRank) ? old.guildRank : 'Sem registro', guildMerit: num(old.guildMerit),
    contracts: list(old.contracts).filter((a) => CONTRACTS.some((x) => x.id === a.id)).map((a) => ({ id: a.id, progress: num(a.progress), notified: a.notified === true })),
    contractsDone: old.contractsDone && typeof old.contractsDone === 'object' ? old.contractsDone : {},
    idle: idleJob(old.idle, city),
  };
  if (data.version !== 3) {
    // Novas tabelas de HP/Mana por classe: preserva a proporção atual.
    // A 0.2 cobrava a Mana do trabalho adiantada; devolve antes de converter.
    const oldMana = num(old.mana) + num(old.idle?.manaSpent);
    c.hp = Math.max(1, Math.round(maxHp * Math.min(1, num(old.hp) / (num(old.maxHp) || 1))));
    c.mana = Math.round(maxMana * Math.min(1, oldMana / (num(old.maxMana) || 1)));
    c.idle = old.idle && Object.hasOwn(JOBS, old.idle.profession) ? { profession: old.idle.profession as Profession, city, startedAt: num(old.idle.startedAt), duration: num(old.idle.duration, 15) } : undefined;
    c.notices = [];
  }
  // Idioma do save (Fase 0): saves antigos não têm o campo e ficam em pt-BR.
  const language = isLanguage(data?.language) ? data.language : 'pt-BR';
  return { version: 3, language, character: c };
}
export function loadSave(): SaveData | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data.version !== 3) localStorage.setItem(BACKUP_KEY, raw);
    return migrate(data);
  } catch {
    // Nunca sobrescreve silenciosamente um save que não abriu.
    localStorage.setItem(BACKUP_KEY, raw);
    return null;
  }
}
/** Há dados gravados que não puderam ser abertos. */
export const hasUnreadableSave = () => localStorage.getItem(KEY) !== null && loadSave() === null;
export const SAVE_KEYS = [KEY, 'brave-isekai-lineage'];
export function saveCharacter(character: Character) { localStorage.setItem(KEY, JSON.stringify({ version: 3, language: getLanguage(), character } satisfies SaveData)); }
export function deleteSave() { localStorage.removeItem(KEY); }

const LINEAGE_KEY = 'brave-isekai-lineage';
/** Valida o Livro dos Heróis vindo do navegador ou de um backup. */
export function readLineage(data: any): Lineage {
  const heroes = (Array.isArray(data?.heroes) ? data.heroes : [])
    .filter((h: any) => h && typeof h.id === 'string' && typeof h.name === 'string')
    .map((h: any) => ({ ...h, level: num(h.level), age: num(h.age, 90), gold: num(h.gold), inheritance: num(h.inheritance), diedAt: num(h.diedAt), rank: RANKS.includes(h.rank) ? h.rank : 'Sem registro' }));
  return { heroes, pending: heroes.some((h: { id: string }) => h.id === data?.pending) ? data.pending : undefined };
}
export function loadLineage(): Lineage {
  try { return readLineage(JSON.parse(localStorage.getItem(LINEAGE_KEY) ?? 'null')); } catch { return { heroes: [] }; }
}
export function saveLineage(l: Lineage) { localStorage.setItem(LINEAGE_KEY, JSON.stringify(l)); }
