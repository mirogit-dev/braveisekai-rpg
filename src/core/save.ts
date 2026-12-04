import type { Character, Profession, SaveData } from './types';
import { CARD_BY_ID, CITIES, maxHpFor, maxManaFor } from './rules';
import { JOBS } from './work';
import { CONTRACTS, RANKS } from './guild';
const KEY = 'brave-isekai-save';
const BACKUP_KEY = 'brave-isekai-save-v2-backup';

const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

/** Converte saves das versões 0.1/0.2 (e backups importados) para o formato atual. */
export function migrate(data: any): SaveData {
  const old = data?.character;
  if (!old || typeof old.name !== 'string' || !['magical', 'physical', 'blessed', 'renegade'].includes(old.gameClass)) throw Error('Arquivo de save inválido.');
  const c: Character = {
    ...old,
    level: num(old.level), xp: num(old.xp), gold: num(old.gold), seals: num(old.seals), age: num(old.age, 18),
    power: num(old.power), resistance: num(old.resistance), luck: num(old.luck), freeAttributePoints: num(old.freeAttributePoints),
    city: CITIES.some((x) => x.name === old.city) ? old.city : 'Verena',
    deck: (old.deck ?? []).filter((id: string) => CARD_BY_ID.has(id)).slice(0, 20),
    inventory: old.inventory ?? [], notices: old.notices ?? [], transactions: old.transactions ?? [], activeEffects: old.activeEffects ?? [],
    guildRank: RANKS.includes(old.guildRank) ? old.guildRank : 'Sem registro', guildMerit: num(old.guildMerit),
    contracts: (old.contracts ?? []).filter((a: { id: string }) => CONTRACTS.some((x) => x.id === a.id)), contractsDone: old.contractsDone ?? {},
  };
  if (data.version !== 3) {
    // Novas tabelas de HP/Mana por classe: preserva a proporção atual.
    const hp = maxHpFor(c.gameClass, c.level), mana = maxManaFor(c.gameClass, c.level);
    // A 0.2 cobrava a Mana do trabalho adiantada; devolve antes de converter.
    const oldMana = num(old.mana) + num(old.idle?.manaSpent);
    c.hp = Math.max(1, Math.round(hp * Math.min(1, num(old.hp) / (num(old.maxHp) || 1))));
    c.mana = Math.round(mana * Math.min(1, oldMana / (num(old.maxMana) || 1)));
    c.maxHp = hp; c.maxMana = mana;
    c.idle = old.idle && old.idle.profession in JOBS ? { profession: old.idle.profession as Profession, city: c.city, startedAt: num(old.idle.startedAt), duration: num(old.idle.duration, 15) } : undefined;
    c.notices = [];
  }
  return { version: 3, character: c };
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
export function saveCharacter(character: Character) { localStorage.setItem(KEY, JSON.stringify({ version: 3, character } satisfies SaveData)); }
export function deleteSave() { localStorage.removeItem(KEY); }
