import type { Character, ItemCategory, Lineage, NoticeCategory, SaveData } from './types';
import { t } from './i18n';
import { getLanguage, isLanguage } from './i18n';
import { CARD_BY_ID, CITIES, GODDESS_BONUSES, TOTAL_XP_TO_100, emptyStats, maxHpFor, maxManaFor } from './rules';
import { CONTRACTS, RANKS } from './guild';
import { findMonsterById } from './monsters';
import { AFFINITY_MAX_POINTS, AFFINITY_THRESHOLDS, MAX_AFFINITY, WAIFU_IDS, WAIFU_ID_MAP } from './waifus';
import { validWaifuMissions, validWaifuSkin, validWaifuSkins } from './skins';
const KEY = 'brave-isekai-save';
/** Nome histórico, da v2: NÃO renomear — backups já guardados usam esta
 * chave (o save atual é v4) e renomear órfã os backups existentes. */
const BACKUP_KEY = 'brave-isekai-save-v2-backup';
/** Versão atual do save (Fase 4, lote 1). Saves de versão anterior são
 * incompatíveis e começam do zero — decisão do Pablo (07/12/2026). */
export const CURRENT_VERSION = 4;

const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

const text = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const oneOf = <T extends string>(v: unknown, options: readonly T[], fallback: T) => (options.includes(v as T) ? (v as T) : fallback);
const safeId = (v: unknown) => (typeof v === 'string' && /^[\w-]+$/.test(v) ? v : crypto.randomUUID());
const STATS = ['ATK', 'XP', 'luck'] as const;
const PROFESSIONS = ['flores', 'minerios', 'agricultura', 'lenhador', 'algodao'] as const;
const CATEGORIES: ItemCategory[] = ['coletaveis', 'drops', 'fabricados'];
const NOTICE_CATEGORIES: NoticeCategory[] = ['work', 'guild', 'character', 'system'];

const items = (v: unknown) => list(v).filter((x) => typeof x.id === 'string' && num(x.quantity) >= 1).map((x) => ({ id: x.id, category: oneOf(x.category, CATEGORIES, 'coletaveis'), quantity: Math.floor(num(x.quantity)), value: Math.max(0, num(x.value)) }));
const notices = (v: unknown) => list(v).filter((x) => typeof x.key === 'string').slice(0, 50).map((x) => ({ ...x, id: safeId(x.id), category: oneOf(x.category, NOTICE_CATEGORIES, 'system'), priority: ([1, 2, 3].includes(x.priority) ? x.priority : 1) as 1 | 2 | 3, action: oneOf(x.action, ['inventario', 'cidade', 'personagem', 'deck', 'guilda', 'ajustes', 'cacar', ''] as const, '') || undefined, read: x.read === true, at: num(x.at) }));
const effects = (v: unknown) => list(v).filter((x) => typeof x.effectId === 'string' && STATS.includes(x.stat)).map((x) => ({ effectId: x.effectId, stat: x.stat, value: num(x.value), endsAt: num(x.endsAt) }));
function idleJob(v: any, city: Character['city']): Character['idle'] {
  if (!v || !PROFESSIONS.includes(v.profession) || !Number.isFinite(v.startedAt)) return undefined;
  return { profession: v.profession, city: CITIES.some((x) => x.name === v.city) ? v.city : city, startedAt: v.startedAt, duration: Math.min(360, Math.max(15, num(v.duration, 15))), luck: Number.isFinite(v.luck) ? v.luck : undefined, baseHp: Number.isFinite(v.baseHp) ? v.baseHp : undefined, baseMana: Number.isFinite(v.baseMana) ? v.baseMana : undefined, notified: Number.isFinite(v.notified) ? v.notified : undefined, buffs: Array.isArray(v.buffs) ? list(v.buffs).filter((b) => typeof b.effectId === 'string' && STATS.includes(b.stat)).map((b) => ({ effectId: b.effectId, stat: b.stat, value: num(b.value), from: num(b.from), to: num(b.to) })) : undefined, owner: v.owner === 'clone' ? 'clone' : undefined };
}

/** Luta contínua (Lote 2): só monstros existentes; sem o campo = sem luta
 * contínua (saves antigos sem o campo continuam válidos, sem quebra). */
function idleFight(v: any, city: Character['city']): Character['idleFight'] {
  if (!v || typeof v.monster !== 'string' || !Number.isFinite(v.startedAt)) return undefined;
  try { findMonsterById(v.monster); } catch { return undefined; }
  return { monster: v.monster, city: CITIES.some((x) => x.name === v.city) ? v.city : city, startedAt: v.startedAt, duration: Math.min(360, Math.max(15, num(v.duration, 15))), baseHp: Number.isFinite(v.baseHp) ? v.baseHp : undefined, baseMana: Number.isFinite(v.baseMana) ? v.baseMana : undefined, baseLevel: Number.isFinite(v.baseLevel) ? v.baseLevel : undefined, baseXp: Number.isFinite(v.baseXp) ? v.baseXp : undefined, deck: Array.isArray(v.deck) ? v.deck.filter((id: string) => CARD_BY_ID.has(id)).slice(0, 20) : undefined, posture: (BATTLE_POSTURES as readonly string[]).includes(v.posture) ? v.posture : undefined, waifu: typeof v.waifu === 'string' && (WAIFU_IDS as string[]).includes(v.waifu) ? v.waifu : undefined, notified: Number.isFinite(v.notified) ? v.notified : undefined };
}

/** Clone (Luta Contínua, Lote 2b): preparo de 2 min e clone ativo de 6 h.
 * Sem os campos = sem clone; valores inválidos somem (sem quebra de save).
 * O preparo pronto antes de recarregar é liquidado pelo `settleClone`
 * no primeiro `passTime()` — fechar o jogo não cancela o preparo. */
function clonePreparing(v: any, city: Character['city']): Character['clonePreparing'] {
  if (!v || !Number.isFinite(v.startedAt) || !Number.isFinite(v.readyAt) || v.readyAt <= v.startedAt) return undefined;
  return { startedAt: v.startedAt, readyAt: v.readyAt, city: CITIES.some((x) => x.name === v.city) ? v.city : city };
}
function cloneField(v: any): Character['clone'] {
  if (!v || !Number.isFinite(v.createdAt) || !Number.isFinite(v.expiresAt) || v.expiresAt <= v.createdAt) return undefined;
  return { createdAt: v.createdAt, expiresAt: v.expiresAt };
}

/** Transações já guardam chave + parâmetros (Fase 1b); sem chave, fica só o
 * rótulo resolvido, como texto. Não há mais migração de rótulos PT: saves
 * de versão anterior são incompatíveis (Fase 4, lote 1). */
const migrateTransaction = (x: any) => {
  const label = text(x.label);
  if (typeof x.key === 'string' && x.key) return { label, key: x.key, params: x.params, amount: num(x.amount), at: num(x.at) };
  return { label, amount: num(x.amount), at: num(x.at) };
};

/** Afinidade por pontos (0.6.32, decisão do Pablo): mapa
 * `waifuAffinityPoints` (0–10.000 por Waifu; 0 some do save, fora da faixa
 * é preso ao intervalo). Saves antigos (0.6.20–0.6.31) com o mapa de
 * ESTRELAS `waifuAffinity` (1–5) migram para os pontos do patamar (1→0,
 * 2→500, 3→2.000, 4→5.000, 5→10.000) — quem já jogava não perde a
 * afinidade. IDs antigos (0.6.20–0.6.29) migram para os novos da 0.6.32
 * (`WAIFU_ID_MAP`) nos dois campos; IDs desconhecidos são descartados. */
const waifuAffinityPoints = (old: any) => {
  const out: Record<string, number> = {};
  const put = (rawId: string, raw: unknown, asPoints: boolean) => {
    const id = (WAIFU_ID_MAP as Record<string, string>)[rawId] ?? rawId;
    if (!(WAIFU_IDS as string[]).includes(id) || typeof raw !== 'number' || !Number.isFinite(raw)) return;
    const value = asPoints
      ? Math.min(AFFINITY_MAX_POINTS, Math.max(0, Math.floor(raw)))
      : AFFINITY_THRESHOLDS[Math.min(MAX_AFFINITY, Math.max(1, Math.floor(raw))) - 1];
    if (value > 0) out[id] = value;
  };
  const points = old?.waifuAffinityPoints;
  if (points && typeof points === 'object') {
    for (const [rawId, raw] of Object.entries(points as Record<string, unknown>)) put(rawId, raw, true);
  } else if (old?.waifuAffinity && typeof old.waifuAffinity === 'object') {
    // Legado (estrelas 1–5) → pontos do patamar.
    for (const [rawId, raw] of Object.entries(old.waifuAffinity as Record<string, unknown>)) put(rawId, raw, false);
  }
  return Object.keys(out).length ? out : undefined;
};

/** Postura de batalha (Opção 2, Fase 2): só os 3 valores conhecidos; qualquer
 * outro some e o jogo volta para Equilibrado. */
const BATTLE_POSTURES = ['cautious', 'balanced', 'ambitious'] as const;

/** Presets de deck (Opção 2, Fase 2): até 3 espaços; cada preset fica só com
 * cartas existentes (no máximo 5 cópias de cada, 20 cartas) e espaços vazios
 * somem; sem nenhum preset válido, o campo some do save. */
const deckPresets = (v: unknown) => {
  if (!Array.isArray(v)) return undefined;
  const out: string[][] = [];
  for (const slot of v.slice(0, 3)) {
    if (!Array.isArray(slot)) continue;
    const copies = new Map<string, number>();
    const kept: string[] = [];
    for (const id of slot) {
      if (typeof id !== 'string' || !CARD_BY_ID.has(id)) continue;
      const n = (copies.get(id) ?? 0) + 1;
      if (n > 5) continue;
      copies.set(id, n);
      kept.push(id);
    }
    if (kept.length) out.push(kept.slice(0, 20));
  }
  return out.length ? out : undefined;
};

/** Valida e normaliza um save da versão atual (4). Saves de versão anterior
 * são incompatíveis e rejeitados — o jogo começa do zero (decisão do Pablo,
 * 07/12/2026: beta em que só ele joga para testar). */
export function migrate(data: any): SaveData {
  if (data?.version !== CURRENT_VERSION) throw Error(t('core.error.bad_save'));
  const old = data?.character;
  if (!old || typeof old.name !== 'string' || !['magical', 'physical', 'blessed', 'renegade'].includes(old.gameClass)) throw Error(t('core.error.bad_save'));
  const level = Math.min(100, Math.max(0, Math.floor(num(old.level))));
  const city = CITIES.some((x) => x.name === old.city) ? old.city : 'Verena';
  const maxHp = maxHpFor(old.gameClass, level), maxMana = maxManaFor(old.gameClass, level);
  const c: Character = {
    ...old,
    id: safeId(old.id), name: old.name.slice(0, 24), sex: oneOf(old.sex, ['Masculino', 'Feminino', 'Outros'] as const, 'Outros'), avatar: text(old.avatar),
    goddessBonus: GODDESS_BONUSES.includes(old.goddessBonus) ? old.goddessBonus : 'wealth',
    level, xp: Math.min(TOTAL_XP_TO_100, Math.max(0, num(old.xp))), gold: Math.max(0, num(old.gold)), seals: num(old.seals), age: num(old.age, 18), createdAt: num(old.createdAt, Date.now()),
    maxHp, maxMana, hp: Math.min(maxHp, Math.max(1, num(old.hp, maxHp))), mana: Math.min(maxMana, Math.max(0, num(old.mana, maxMana))),
    heirSex: typeof old.heirSex === 'string' && ['Masculino', 'Feminino', 'Outros'].includes(old.heirSex) ? old.heirSex : undefined,
    heirAncestor: typeof old.heirAncestor === 'string' ? old.heirAncestor : undefined,
    familyDiscount: old.familyDiscount === true,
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
    // Luta contínua (Lote 2): luta em andamento validada; sem o campo = sem
    // luta contínua. Cooldown global do chefe: instante da última luta
    // contra chefe; sem o campo = nenhum chefe enfrentado (sem cooldown).
    idleFight: idleFight(old.idleFight, city),
    bossFoughtAt: Number.isFinite(old.bossFoughtAt) ? old.bossFoughtAt : undefined,
    // Clone (Luta Contínua, Lote 2b): preparo e clone ativo validados;
    // sem os campos = sem clone (sem quebra de save).
    clonePreparing: clonePreparing(old.clonePreparing, city),
    clone: cloneField(old.clone),
    // Companheira (Opção 2, Fase 1): ID desconhecido some; saves antigos
    // sem os campos = sem companheira (sem quebra de save). IDs antigos
    // (0.6.20–0.6.29) migram para os novos da 0.6.32 (`WAIFU_ID_MAP`); a
    // afinidade antiga em estrelas vira pontos do patamar (0.6.32).
    waifu: typeof old.waifu === 'string' && (WAIFU_IDS as string[]).includes(((WAIFU_ID_MAP as Record<string, string>)[old.waifu] ?? old.waifu)) ? ((WAIFU_ID_MAP as Record<string, string>)[old.waifu] ?? old.waifu) : undefined,
    waifuAffinityPoints: waifuAffinityPoints(old),
    // Skins das Waifus (GDD 0.6.36): desbloqueadas, equipada e missões
    // aceitas validadas; saves antigos sem os campos = só Padrão (sem
    // quebra de save); valores inválidos somem.
    waifuSkins: validWaifuSkins(old.waifuSkins),
    waifuSkin: validWaifuSkin(old.waifuSkin),
    waifuMissions: validWaifuMissions(old.waifuMissions),
    // Preparação de batalha (Opção 2, Fase 2): postura e presets validados;
    // saves antigos sem os campos = Equilibrado e sem presets (sem quebra).
    battlePosture: (BATTLE_POSTURES as readonly string[]).includes(old.battlePosture) ? old.battlePosture : undefined,
    deckPresets: deckPresets(old.deckPresets),
  };
  // Idioma do save (Fase 0): saves antigos não têm o campo e ficam em pt-BR.
  const language = isLanguage(data?.language) ? data.language : 'pt-BR';
  return { version: CURRENT_VERSION, language, character: c };
}
export function loadSave(): SaveData | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    // Guarda uma cópia do save bruto antes de descartá-lo por incompatível.
    if (data.version !== CURRENT_VERSION) localStorage.setItem(BACKUP_KEY, raw);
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
export function saveCharacter(character: Character) { localStorage.setItem(KEY, JSON.stringify({ version: CURRENT_VERSION, language: getLanguage(), character } satisfies SaveData)); }
export function deleteSave() { localStorage.removeItem(KEY); }

const LINEAGE_KEY = 'brave-isekai-lineage';
/** Valida o Livro dos Heróis vindo do navegador ou de um backup. */
export function readLineage(data: any): Lineage {
  const heroes = (Array.isArray(data?.heroes) ? data.heroes : [])
    .filter((h: any) => h && typeof h.id === 'string' && typeof h.name === 'string')
    .map((h: any) => ({
      id: h.id, name: h.name,
      heirSex: typeof h.heirSex === 'string' ? h.heirSex : undefined,
      heirAncestor: typeof h.heirAncestor === 'string' ? h.heirAncestor : undefined,
      sex: oneOf(h.sex, ['Masculino', 'Feminino', 'Outros'] as const, 'Outros'),
      avatar: text(h.avatar), gameClass: oneOf(h.gameClass, ['magical', 'physical', 'blessed', 'renegade'] as const, 'physical'),
      level: num(h.level), age: num(h.age, 90), gold: num(h.gold), inheritance: num(h.inheritance), diedAt: num(h.diedAt),
      rank: RANKS.includes(h.rank) ? h.rank : 'Sem registro',
    }));
  return { heroes, pending: heroes.some((h: { id: string }) => h.id === data?.pending) ? data.pending : undefined };
}
export function loadLineage(): Lineage {
  try { return readLineage(JSON.parse(localStorage.getItem(LINEAGE_KEY) ?? 'null')); } catch { return { heroes: [] }; }
}
export function saveLineage(l: Lineage) { localStorage.setItem(LINEAGE_KEY, JSON.stringify(l)); }
