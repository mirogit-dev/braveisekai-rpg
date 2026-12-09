/** Idade, velhice e linhagem (GDD 0.2): +1 ano por semana real; morte aos 90 anos, ou 120 no nível 100. */
import type { Character, Hero, Lineage, Rank } from './types';
import { locale, t } from './i18n';
import { heirDisplayTitle } from './data-names';
import { addGold, createCharacter, notice } from './rules';
import { settleWork } from './work';
import { settleFight } from './fightIdle';
import { RANKS } from './guild';

export const YEAR_MS = 7 * 24 * 3600_000;
export const START_AGE = 18;
export const maxAge = (level: number) => (level >= 100 ? 120 : 90);
export const ageAt = (c: Character, now: number) => START_AGE + Math.max(0, Math.floor((now - c.createdAt) / YEAR_MS));
export const deathAt = (c: Character) => c.createdAt + (maxAge(c.level) - START_AGE) * YEAR_MS;
/** Idades que disparam aviso: 80, 85 e 89 (ou 110, 115 e 119 no nível 100). */
export const warningAges = (level: number) => [10, 5, 1].map((before) => maxAge(level) - before);

/** Título de herdeiro gerado na exibição (decisão do Pablo, Fase 4 § 7):
 * o save guarda `{ heirSex, ancestorName }`, nunca o texto. */
export const heirTitle = (sex: Character['sex'], name: string) => heirDisplayTitle(sex, name);
const inheritedRank = (rank: Rank) => RANKS.indexOf(rank) >= RANKS.indexOf('B');

function remember(c: Character, at: number): Hero {
  return { id: c.id, name: c.name, heirSex: c.heirSex, heirAncestor: c.heirAncestor, sex: c.sex, avatar: c.avatar, gameClass: c.gameClass, level: c.level, age: maxAge(c.level), rank: c.guildRank, gold: c.gold, inheritance: Math.floor(c.gold * 0.25), diedAt: at };
}

export type Passage = { character: Character; death?: undefined } | { character?: undefined; death: Hero };

/** Aplica a passagem do tempo: aniversários, alertas e, se for o caso, o fim da vida. */
export function advanceTime(c: Character, now = Date.now()): Passage {
  let n = c;
  if (now >= deathAt(n)) {
    // O trabalho que terminou antes do fim da vida ainda conta (e pode levar ao nível 100).
    n = settleWork(n, deathAt(n));
    // A luta contínua também é liquidada no fim da vida, como o trabalho.
    n = settleFight(n, deathAt(n));
    // O Clone morre junto com o herói (Lote 2b): as filas já foram
    // liquidadas acima (o trabalho do clone, se houver, pelo `settleWork`);
    // o preparo e o clone somem com o personagem.
    n = { ...n, clone: undefined, clonePreparing: undefined };
    if (now >= deathAt(n)) return { death: remember(n, deathAt(n)) };
  }
  const age = ageAt(n, now);
  if (age <= n.age) return { character: n };
  const previous = n.age;
  const limit = maxAge(n.level);
  n = notice({ ...n, age }, 'age.birthday', 'character', 1, { age, left: limit - age }, 'personagem');
  const crossed = warningAges(n.level).filter((a) => a > previous && a <= age).pop();
  if (crossed) n = notice(n, 'age.warning', 'character', limit - crossed <= 5 ? 3 : 2, { age, left: limit - age, limit }, 'personagem');
  return { character: n };
}

/** Registra o antecessor no Livro dos Heróis e deixa a sucessão disponível. */
export const recordDeath = (l: Lineage, hero: Hero): Lineage => (l.heroes.some((h) => h.id === hero.id) ? l : { heroes: [hero, ...l.heroes], pending: hero.id });
export const pendingAncestor = (l: Lineage) => l.heroes.find((h) => h.id === l.pending);

export function createSuccessor(input: Parameters<typeof createCharacter>[0], ancestor: Hero): Character {
  let c: Character = { ...createCharacter(input), heirSex: input.sex, heirAncestor: ancestor.name };
  if (ancestor.inheritance > 0) c = addGold(c, ancestor.inheritance, { key: 'wallet.inheritance', params: { name: ancestor.name } });
  if (inheritedRank(ancestor.rank)) c = { ...c, guildRank: 'E', guildMerit: 150, familyDiscount: true };
  return notice(c, 'lineage.heir', 'character', 2, { name: ancestor.name, gold: ancestor.inheritance }, 'personagem');
}
export const heirBenefits = (h: Hero) => [t('ui.create.heir_gold', { gold: (50 + h.inheritance).toLocaleString(locale()) }), t('ui.create.heir_title', { name: h.name }), ...(inheritedRank(h.rank) ? [t('ui.create.heir_rank'), t('ui.create.heir_discount')] : [])];
