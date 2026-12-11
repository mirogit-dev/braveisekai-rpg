/** Combate automático por cartas (GDD 0.2): turnos alternados, sorteio sem reposição, até 50 turnos. */
import type { Card, Character, BattlePosture, NoticeAction, NoticeCategory, Params } from './types';
import { ALL_CARDS, CARD_BY_ID, addItem, countStats, effectBonus, getCardsForClass, maxHpFor, maxManaFor, notice, xpToNext } from './rules';
import { parseEffect, type Dot, type Effect, type Mod, type Stat } from './effects';
import { monsterSpeciesDeck } from './monster-cards';
import { locale, t } from './i18n';
import { cardName, itemName, monsterName, resolveParams, waifuName, governanceName } from './data-names';
import { GOVERNANCE_BY_MONSTER } from './governance';
import { findMonsterById, type Monster, type Region } from './monsters';
import { AFFINITY_MAX_POINTS, AFFINITY_POINTS_PER_WIN, WAIFU_BY_ID, affinityOf, affinityPointsOf, affinityScale, waifuPassiveMods } from './waifus';
import { BATTLE_POSTURE_MULTS, battlePostureOf, elementalDamageMul, isBattlePosture } from './preparation';
import { seeded } from './work';

export type Rng = () => number;
export type Outcome = 'victory' | 'defeat' | 'draw' | 'fled';
interface Shield { value: number; turns: number; vs: 'all' | 'physical' | 'magical'; reflect: number; counter: number; critGuard: number; breakHeal?: number; }
export interface Fighter {
  name: string; hp: number; maxHp: number; mana: number; maxMana: number; power: number; resistance: number; luck: number;
  deck: Card[]; pile: Card[]; shields: Shield[]; dots: Dot[]; mods: Mod[]; dodge: number; stunned: boolean; immune: number;
  agony?: { damage: number; turns: number }; hots: { hp: number; mana: number; turns: number }[];
  potions: number; lastTaken: number; damageBonus: number; guard: number; boss: boolean; npc: boolean;
  /** Companheira (Opção 2, Fase 1): ativa em `playerFighter`;
   * `critDamageBonus` é o +10% de dano crítico da Kassia (a passiva não
   * cabe em `Mod`, que não tem `critDamage`). A intervenção é repetida
   * (ritmo novo, 0.6.32): a cada `interval` turnos da Waifu, sem trava de
   * uso único — `triggerWaifu` devolve se agiu no turno, e o `Frame` é
   * marcado a partir disso.
   * Postura de batalha (Opção 2, Fase 2): `dealtMul`/`takenMul` são os
   * multiplicadores de dano causado/recebido do lutador (só o jogador tem
   * postura; o monstro fica em 1/1). */
  waifu?: { id: string; affinity: number; level: number }; critDamageBonus?: number;
  /** Transitórios da reprodução (nunca vão para o save): `crits` guarda
   * quantos acertos críticos a última carta causou; `shieldBroke` marca
   * que uma barreira do lutador quebrou neste passo. Ambos são consumidos
   * por `record()` em `simulate()` e zerados logo em seguida. */
  crits?: number; shieldBroke?: boolean;
  /** Transitório dos valores reais (GDD 0.6.41): linhas calculadas por
   * `cardValues()` no momento em que a carta é jogada, consumidas por
   * `record()` para o `Frame` da arena mostrar o número contextual final. */
  lastCardValues?: CardValueLine[];
  /** Transitórios das estatísticas da luta (notas de arena, GDD 0.6.30):
   * totais acumulados de barreiras — quantas foram erguidas, com que valor
   * total e quanto dano absorveram. Só apresentação (`record()` fotografa
   * os totais no `Frame`); nunca vão para o save. */
  barriersUsed?: number; barriersValue?: number; barriersAbsorbed?: number;
  dealtMul?: number; takenMul?: number;
  /** Governança do chefe (Opção 2, Fase 4): `monsterId` identifica o chefe
   * na tabela de Governança (`governance.ts`); `governanceUsed` marca o
   * uso único por luta. Monstros sem Governança não usam nada no turno 8. */
  monsterId?: string; governanceUsed?: boolean;
  /** Espécie e elemento do lutador (Opção 2, Fases 0 e 3): o monstro traz os
   * dois de `Monster` (sem eles = Neutro/sem espécie); o jogador não tem
   * elemento nem espécie — a vantagem elemental e o bônus contra espécie só
   * se aplicam às cartas do jogador contra o monstro. */
  element?: string; species?: string;
}

export function makeFighter(p: Partial<Fighter> & Pick<Fighter, 'name' | 'hp' | 'maxHp' | 'mana' | 'maxMana' | 'power' | 'resistance' | 'luck' | 'deck'>): Fighter {
  return { pile: [], shields: [], dots: [], mods: [], dodge: 0, stunned: false, immune: 0, hots: [], potions: 0, lastTaken: 0, damageBonus: 0, guard: 0, boss: false, npc: false, critDamageBonus: 0, dealtMul: 1, takenMul: 1, ...p };
}

/** Monstro segue a lógica de personagem: mesmos pontos de atributo e deck do mesmo tamanho; as cartas são as da espécie (gate por nível), não mais as das classes da região. */
export function buildMonster(monster: Monster, _region: Region | undefined, deckSize: number, rng: Rng): Fighter {
  const L = monster.level;
  const points = 8 + L;
  const boss = !!monster.boss;
  // Cartas de monstros (GDD 0.6.41): quem tem espécie luta com o kit da
  // espécie (composição fixa ponderada, `monster-cards.ts`); o deck não vem
  // mais das classes da região (`Region.classes` foi removido). Sem espécie
  // — examinadores humanos e duelistas, aventureiros — segue o deck de
  // classe de sempre (a do duelista, ou básica+física no examinador).
  const speciesDeck = monsterSpeciesDeck(monster, deckSize);
  const classes = monster.classes ?? ['basic', 'physical'];
  const usable = ALL_CARDS.filter((c) => classes.includes(c.class) && c.level <= L && c.mana <= 40 + L * 7);
  const attacks = usable.filter((c) => parseEffect(c).damage).sort((a, b) => b.level - a.level);
  const others = usable.filter((c) => !parseEffect(c).damage && c.id !== 'basic_15_smoke_bomb' && c.id !== 'basic_05_mana_pot').sort((a, b) => b.level - a.level);
  const pick = (pool: Card[]) => pool[Math.floor(rng() * Math.min(pool.length, 6))];
  const deck = speciesDeck ?? Array.from({ length: deckSize }, (_, i) => (i % 3 === 2 && others.length ? pick(others) : pick(attacks)));
  const hp = Math.round((230 + L * 48) * (boss ? 2 : 1));
  const mana = Math.round((250 + L * 55) * (boss ? 1.5 : 1));
  const cap = (v: number) => Math.min(100, Math.round(v * (boss ? 1.2 : 1)));
  return makeFighter({ name: monsterName(monster.id), hp, maxHp: hp, mana, maxMana: mana, power: cap(points * 0.45), resistance: cap(points * 0.35), luck: cap(points * 0.2), deck, boss, npc: !!monster.npc, element: monster.element ?? 'neutro', species: monster.species, monsterId: monster.id });
}

const stat = (f: Fighter, s: Stat) => {
  const base = s === 'power' || s === 'resistance' || s === 'luck' ? f[s] : 0;
  const mods = f.mods.filter((m) => m.stat === s);
  const pct = mods.filter((m) => !m.flat).reduce((a, m) => a + m.value, 0);
  const flat = mods.filter((m) => m.flat).reduce((a, m) => a + m.value, 0);
  const total = base * (1 + pct / 100) + flat;
  return s === 'damage' || s === 'healing' || s === 'cost' ? total : Math.max(0, total);
};
const isMagic = (c: Card) => /mágic|arcan|sagrado/i.test(c.effect) || c.class === 'magical';

/** Valores reais da carta (regra do Pablo, 11/12/2026 — GDD 0.6.41):
 * nenhuma carta mostra só a fórmula. O número principal é o valor
 * contextual final — o que acontece se a carta for jogada agora, neste
 * contexto (atributos atuais, buffs/debuffs ativos, vantagem elemental e
 * postura já aplicados), com selo pequeno do modificador quando ele existe;
 * a fórmula fica como texto secundário. Decisão do Pablo: contextual final,
 * não valor-base.
 *
 * Fonte única de cálculo: `contextualDamage()` é a mesma conta que
 * `playCard()` usa para resolver o dano (o crítico, aleatório, entra como
 * fator; a exibição usa fator 1). Se o número exibido e o do frame de
 * batalha divergirem sem crítico/esquiva/barreira, é bug — há teste disso.
 * O arredondamento é o do combate: piso, uma vez, no fim de cada acerto. */
export interface CardValueSeal { key: string; params: Params; }
export interface CardValueLine { key: string; params: Params; seals?: CardValueSeal[]; }

/** Elemento efetivo da carta: a carta de monstro herda o elemento do
 * monstro que a joga (decisão do Pablo — quem tem elemento é o monstro);
 * a carta do herói usa o elemento próprio dela. */
export const effectiveCardElement = (card: Card, self: Fighter) =>
  card.class === 'monster' ? self.element : card.element;

function bonusApplies(e: Effect, self: Fighter, foe: Fighter): boolean {
  const b = e.bonus;
  if (!b) return false;
  return (b.when === 'foeLow' && foe.hp < (foe.maxHp * b.threshold) / 100)
    || (b.when === 'selfLow' && self.hp < (self.maxHp * b.threshold) / 100)
    || (b.when === 'foeBleeding' && foe.dots.some((d) => d.kind === 'bleed'))
    || (b.when === 'foePoisoned' && foe.dots.some((d) => d.kind === 'poison'))
    || (b.when === 'noShield' && !foe.shields.length)
    || (b.when === 'selfBuffed' && self.mods.some((m) => m.value > 0))
    || (b.when === 'foeSpecies' && (!!b.species?.includes(foe.species ?? '') || (!!b.boss && foe.boss)));
}

/** Dano determinístico de um acerto, antes da postura (o `hurt()` aplica
 * `dealtMul × takenMul` por cima, como sempre). `critFactor` é 1 na
 * exibição e o fator sorteado no combate — a ordem das multiplicações é a
 * mesma de antes da refatoração (base → bônus condicional → extras →
 * crítico → bônus de dano → vantagem elemental → guarda). */
export function contextualDamage(card: Card, e: Effect, self: Fighter, foe: Fighter, critFactor = 1) {
  if (!e.damage) return { prePosture: 0, elementalMul: 1, postureMul: 1 };
  let dmg = e.damage.base + stat(self, e.damage.scale) * e.damage.per;
  if (bonusApplies(e, self, foe)) dmg *= 1 + e.bonus!.pct / 100;
  if (e.currentHpPct) dmg += foe.boss ? Math.min(800, (foe.hp * e.currentHpPct) / 100) : (foe.hp * e.currentHpPct) / 100;
  dmg += (self.lastTaken * e.lastDamagePct) / 100 + e.perDebuff * (foe.dots.length + foe.mods.filter((m) => m.value < 0).length);
  dmg *= critFactor;
  dmg *= 1 + (self.damageBonus + stat(self, 'damage')) / 100;
  // Vantagem elemental (Opção 2, Fase 3): ×1,15 quando o elemento vence,
  // ×0,85 quando perde; só dano direto de carta. A conta é em por cento
  // (×115/100) e não em decimal (×1,15): 220 × 1,15 em ponto flutuante dá
  // 252,99… e o piso viraria 252 em vez de 253.
  const elementalMul = elementalDamageMul(effectiveCardElement(card, self), foe.element);
  dmg = (dmg * Math.round(elementalMul * 100)) / 100;
  if (foe.guard) dmg *= 1 - foe.guard / 100;
  const postureMul = (self.dealtMul ?? 1) * (foe.takenMul ?? 1);
  return { prePosture: dmg, elementalMul, postureMul };
}

const fmtMul = (mul: number) => `×${mul.toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtPct1 = (v: number) => v.toLocaleString(locale(), { maximumFractionDigits: 1 });

/** Linhas de valor real da carta neste contexto (quem joga × alvo), para a
 * UI renderizar com `t(key, params)` — números crus nos params, formatados
 * no locale pela UI; selos e percentuais com casa decimal já vêm como texto
 * formatado. Vale para qualquer carta: as de monstros desde a 0.6.41 e as
 * 195 do jogador desde a moldura do guia (0.6.42), pela mesma função —
 * toda carta tem pelo menos uma linha (há teste de cobertura). */
export function cardValues(card: Card, self: Fighter, foe: Fighter): CardValueLine[] {
  const e = parseEffect(card);
  const lines: CardValueLine[] = [];
  let damageTotal = 0;
  if (e.damage) {
    const { prePosture, elementalMul, postureMul } = contextualDamage(card, e, self, foe);
    const perHit = Math.floor(prePosture * postureMul);
    damageTotal = perHit * e.damage.hits;
    const seals: CardValueSeal[] = [];
    if (elementalMul !== 1) seals.push({ key: 'ui.cardvalue.seal_elemental', params: { mul: fmtMul(elementalMul) } });
    if (postureMul !== 1) seals.push({ key: 'ui.cardvalue.seal_posture', params: { mul: fmtMul(postureMul) } });
    const kind = t(isMagic(card) ? 'ui.cardvalue.kind_magic' : 'ui.cardvalue.kind_physical');
    lines.push(e.damage.hits > 1
      ? { key: 'ui.cardvalue.damage_hits', params: { perHit, hits: e.damage.hits, total: damageTotal, kind }, seals }
      : { key: 'ui.cardvalue.damage', params: { total: damageTotal, kind }, seals });
  }
  if (e.dot) {
    lines.push({
      key: 'ui.cardvalue.dot',
      params: { kind: t(`ui.cardvalue.dot_${e.dot.kind}`), perTurn: e.dot.perTurn, turns: e.dot.turns, total: e.dot.perTurn * e.dot.turns },
    });
  }
  if (e.shield) {
    const value = Math.floor(e.shield.base + stat(self, 'resistance') * e.shield.per);
    lines.push({ key: `ui.cardvalue.shield_${e.shield.vs}${e.shield.turns > 1 ? '_turns' : ''}`, params: { value, turns: e.shield.turns } });
  }
  if (e.counter) {
    lines.push({ key: 'ui.cardvalue.counter', params: { value: Math.floor(e.counter.base + stat(self, e.counter.scale) * e.counter.per) } });
  }
  if (e.reflect) lines.push({ key: 'ui.cardvalue.reflect', params: { pct: e.reflect } });
  if (e.heal) {
    const nominal = Math.floor((e.heal.base + stat(self, 'resistance') * e.heal.perRes + (self.maxHp * e.heal.pctMax) / 100)
      * (e.heal.lowBonus && self.hp < (self.maxHp * e.heal.lowBonus.threshold) / 100 ? 1 + e.heal.lowBonus.pct / 100 : 1)
      * Math.max(0, 1 + stat(self, 'healing') / 100));
    const effective = Math.min(nominal, Math.max(0, Math.floor(self.maxHp - self.hp)));
    lines.push(e.heal.turns > 1
      ? { key: 'ui.cardvalue.heal_turns', params: { amount: nominal, turns: e.heal.turns } }
      : effective < nominal
        ? { key: 'ui.cardvalue.heal_effective', params: { amount: nominal, effective } }
        : { key: 'ui.cardvalue.heal', params: { amount: nominal } });
  }
  if (e.lifesteal) {
    lines.push({ key: 'ui.cardvalue.lifesteal', params: { pct: e.lifesteal, amount: Math.floor((damageTotal * e.lifesteal) / 100) } });
  }
  if (e.mana) {
    const amount = Math.floor(e.mana.flat + (self.maxMana * e.mana.pctMax) / 100);
    lines.push(e.mana.turns > 1
      ? { key: 'ui.cardvalue.mana_turns', params: { amount, turns: e.mana.turns } }
      : { key: 'ui.cardvalue.mana_gain', params: { amount } });
  }
  if (e.drain) lines.push({ key: 'ui.cardvalue.drain', params: { amount: Math.min(Math.floor(foe.mana), e.drain) } });
  if (e.selfHpPct) {
    const amount = Math.max(0, Math.min(Math.floor((self.hp * e.selfHpPct) / 100), Math.floor(self.hp) - 1));
    lines.push({ key: 'ui.cardvalue.sacrifice', params: { pct: e.selfHpPct, amount } });
  }
  for (const m of e.mods) {
    const target = m.target === 'self' ? self : foe;
    const statName = t(`ui.cardvalue.stat_${m.stat}`);
    if ((m.stat === 'power' || m.stat === 'resistance' || m.stat === 'luck') && !m.flat) {
      const before = Math.floor(stat(target, m.stat));
      const after = Math.floor(stat({ ...target, mods: [...target.mods, { ...m, turns: m.turns + 1 }] }, m.stat));
      lines.push({
        key: m.value >= 0 ? 'ui.cardvalue.buff_stat' : 'ui.cardvalue.debuff_stat',
        params: { stat: statName, pct: Math.abs(m.value), turns: m.turns, before, after },
      });
    } else if (m.stat === 'sealed') {
      lines.push({ key: 'ui.cardvalue.sealed', params: { turns: m.turns } });
    } else {
      lines.push({ key: 'ui.cardvalue.mod_pct', params: { stat: statName, value: m.value > 0 ? `+${m.value}` : `${m.value}`, turns: m.turns } });
    }
  }
  if (e.dodge) lines.push({ key: 'ui.cardvalue.dodge', params: { value: fmtPct1(e.dodge.base + stat(self, 'luck') * e.dodge.perLuck) } });
  if (e.critChance) lines.push({ key: 'ui.cardvalue.crit', params: { value: e.critChance } });
  if (e.ignore) lines.push({ key: 'ui.cardvalue.ignore', params: { pct: e.ignore } });
  if (e.shatter) lines.push({ key: 'ui.cardvalue.shatter', params: { amount: e.shatter } });
  if (e.stun) lines.push({ key: 'ui.cardvalue.stun', params: { value: fmtPct1(stat(self, 'luck') * 0.35) } });
  if (e.cleanse) lines.push({ key: 'ui.cardvalue.cleanse', params: { count: e.cleanse } });
  // Moldura do guia (0.6.42): os efeitos que ainda não tinham linha — sem
  // eles a Fumaça de Fuga e a Maldição da Agonia ficariam sem valor real
  // visível, e crítico/dissipar/imunidade sumiriam da carta. As contas são
  // as mesmas de `playCard()` (fuga: Sorte × 0,9 + 30, teto de 90%;
  // agonia: piso de base + Poder × por).
  if (e.agony) lines.push({ key: 'ui.cardvalue.agony', params: { value: Math.floor(e.agony.base + stat(self, 'power') * e.agony.per), turns: e.agony.turns } });
  if (card.id === 'basic_15_smoke_bomb') lines.push({ key: 'ui.cardvalue.flee', params: { value: fmtPct1(Math.min(90, stat(self, 'luck') * 0.9 + 30)) } });
  if (e.critDamage) lines.push({ key: 'ui.cardvalue.crit_damage', params: { value: e.critDamage } });
  if (e.critGuard) lines.push({ key: 'ui.cardvalue.crit_guard', params: { value: e.critGuard } });
  if (e.dispel) lines.push({ key: 'ui.cardvalue.dispel', params: {} });
  if (e.immune) lines.push({ key: 'ui.cardvalue.immune', params: { turns: e.immune } });
  return lines;
}

/** Aplica dano passando por esquiva e barreiras. `ignore` é a fração (%) que atravessa a defesa.
 * A postura de batalha (Opção 2, Fase 2) multiplica o dano direto: o que o atacante
 * causa (`dealtMul`) e o que o alvo recebe (`takenMul`). Só o jogador tem postura
 * (o monstro fica em 1/1); `applyPosture: false` é para o dano da intervenção da
 * Waifu, que age sozinha e não segue a postura do herói. DoTs não passam por
 * aqui (são descontados direto em `startTurn`), então a postura não os afeta. */
function hurt(target: Fighter, attacker: Fighter, amount: number, magic: boolean, ignore: number, log: string[], applyPosture = true) {
  if (applyPosture) amount *= (attacker.dealtMul ?? 1) * (target.takenMul ?? 1);
  const through = (amount * ignore) / 100;
  let blockable = amount - through;
  let returned = 0;
  let broke = false;
  for (const s of target.shields) {
    if (blockable <= 0) break;
    if (s.vs !== 'all' && (s.vs === 'magical') !== magic) continue;
    const used = Math.min(s.value, blockable);
    s.value -= used;
    blockable -= used;
    target.barriersAbsorbed = (target.barriersAbsorbed ?? 0) + used;
    returned += (used * s.reflect) / 100 + s.counter;
    s.counter = 0;
    if (used > 0 && s.value <= 0) {
      // A barreira foi consumida até zerar: marca o passo para a arena
      // mostrar o efeito de quebra (o `Frame` carrega `shieldBroke`).
      target.shieldBroke = true;
      broke = true;
      if (s.breakHeal) { target.hp = Math.min(target.maxHp, target.hp + s.breakHeal); s.breakHeal = 0; }
    }
  }
  if (broke) log.push(t('core.combat.shield_break', { name: target.name }));
  target.shields = target.shields.filter((s) => s.value > 0 || s.counter > 0);
  const dealt = Math.max(0, Math.floor(through + blockable));
  target.hp -= dealt;
  target.lastTaken += dealt;
  if (returned >= 1) {
    attacker.hp -= Math.floor(returned);
    log.push(t('core.combat.reflect', { name: target.name, damage: Math.floor(returned) }));
  }
  return dealt;
}

/** Executa uma carta. Retorna 'fled' se houve fuga bem-sucedida. */
export function playCard(self: Fighter, foe: Fighter, drawn: Card, turn: number, rng: Rng, log: string[]): 'fled' | void {
  const card = drawn;
  const cost = Math.round(card.mana * (1 + stat(self, 'cost') / 100));
  if (cost > self.mana) {
    const dealt = hurt(foe, self, 15 + stat(self, 'power') * 5, false, 0, log);
    log.push(t('core.combat.no_mana', { turn, name: self.name, card: cardName(card.id), damage: dealt }));
    return;
  }
  self.mana -= cost;
  const e = parseEffect(card);
  const notes: string[] = [];
  if (self.mods.some((m) => m.stat === 'sealed') && !e.damage && (e.heal || e.shield)) { log.push(t('core.combat.sealed', { turn, name: self.name, card: cardName(card.id) })); return; }
  // Valores reais da carta neste contexto (antes de aplicar os efeitos),
  // para a arena mostrar o número final ao lado da fórmula (GDD 0.6.41).
  self.lastCardValues = cardValues(card, self, foe);

  if (card.id === 'basic_05_mana_pot' || card.id === 'bless_24_mana_spring') {
    if (self.potions >= 2) { log.push(t('core.combat.no_uses', { turn, name: self.name, card: cardName(card.id) })); return; }
    self.potions++;
  }
  if ((card.id === 'basic_04_heal_pot' && self.hp >= self.maxHp) || (card.id === 'basic_05_mana_pot' && self.mana >= self.maxMana)) {
    self.shields.push({ value: 50, turns: 1, vs: 'all', reflect: 0, counter: 0, critGuard: 0 });
    self.barriersUsed = (self.barriersUsed ?? 0) + 1; self.barriersValue = (self.barriersValue ?? 0) + 50;
    log.push(t('core.combat.pot_shield', { turn, name: self.name, card: cardName(card.id) }));
    return;
  }
  if (card.id === 'basic_15_smoke_bomb') {
    if (self.hp < self.maxHp * 0.3) {
      if (rng() * 100 < Math.min(90, stat(self, 'luck') * 0.9 + 30)) { log.push(t('core.combat.fled', { turn, name: self.name, card: cardName(card.id) })); return 'fled'; }
      self.guard = 20;
      log.push(t('core.combat.flee_failed', { turn, name: self.name, card: cardName(card.id) }));
    } else {
      self.dodge = 25;
      log.push(t('core.combat.smoke_dodge', { turn, name: self.name, card: cardName(card.id) }));
    }
    return;
  }

  if (e.cleanse) {
    const bad = self.mods.filter((m) => m.target === 'foe').slice(0, e.cleanse);
    self.mods = self.mods.filter((m) => !bad.includes(m));
    self.dots.splice(0, e.cleanse);
    self.agony = undefined;
  }
  if (e.immune) self.immune = e.immune;
  if (e.dispel) { const i = self === foe ? -1 : foe.mods.findIndex((m) => m.target === 'self' && m.value > 0); if (i >= 0) foe.mods.splice(i, 1); }
  if (e.shatter) {
    let left = e.shatter;
    for (const s of foe.shields) { const used = Math.min(left, s.value); s.value -= used; left -= used; }
  }
  for (const m of e.mods) {
    const target = m.target === 'self' ? self : foe;
    if (m.target === 'foe' && target.immune) continue;
    // +1 porque a contagem diminui no início do turno de quem carrega o efeito.
    target.mods.push({ ...m, turns: m.turns + 1 });
  }
  // Sacrifício de HP (Pacto de Sangue do demônio, GDD 0.6.41; o Pacto
  // Sombrio do herói entra pela mesma regra): % do HP atual, piso, nunca
  // abaixo de 1 HP — o pacto não mata quem o paga — e ignora barreira,
  // porque não é dano recebido, é preço pago. Evento próprio no log.
  if (e.selfHpPct) {
    const amount = Math.max(0, Math.min(Math.floor((self.hp * e.selfHpPct) / 100), Math.floor(self.hp) - 1));
    self.hp -= amount;
    if (amount > 0) notes.push(t('core.combat.sacrifice_note', { amount }));
  }

  if (e.damage) {
    const ambush = card.id === 'basic_14_ambush' && turn === 1 ? 35 : 0;
    let total = 0, crits = 0;
    for (let h = 0; h < e.damage.hits; h++) {
      if (foe.dodge && rng() * 100 < foe.dodge) { notes.push(t('core.combat.dodged')); foe.dodge = 0; continue; }
      // Crítico sorteado antes da conta para entrar como fator na mesma
      // função que a exibição usa (`contextualDamage`, fator 1 no display).
      let critFactor = 1;
      if (rng() * 100 < stat(self, 'luck') + stat(self, 'crit') + e.critChance + ambush) {
        // Base provisória de 150%; Poder aumenta e Resistência reduz o dano crítico.
        const guard = stat(foe, 'resistance') + foe.shields.reduce((a, s) => Math.max(a, s.critGuard), 0);
        critFactor = 1 + Math.max(0, 50 + stat(self, 'power') + e.critDamage + (self.critDamageBonus ?? 0) - guard) / 100;
        crits++;
      }
      const dmg = contextualDamage(card, e, self, foe, critFactor).prePosture;
      total += hurt(foe, self, dmg, isMagic(card), e.ignore, log);
    }
    notes.push(crits ? t('core.combat.damage_note_crit', { total }) : t('core.combat.damage_note', { total }));
    self.crits = crits;
    if (e.lifesteal) self.hp = Math.min(self.maxHp, self.hp + Math.floor((total * e.lifesteal) / 100));
    if (self.agony) { self.hp -= self.agony.damage; notes.push(t('core.combat.agony', { damage: self.agony.damage })); }
    if (card.id === 'mage_20_chain_storm' && !crits) e.mana = undefined;
  }
  if (card.id === 'reneg_08_hemorrhage') for (const d of foe.dots) if (d.kind === 'bleed') d.perTurn *= 2;

  if (e.shield || e.counter || (e.reflect && !e.damage)) {
    const value = e.shield ? e.shield.base + stat(self, 'resistance') * e.shield.per : 0;
    const counter = e.counter ? e.counter.base + stat(self, e.counter.scale) * e.counter.per : 0;
    self.shields.push({ value, turns: e.shield?.turns ?? 1, vs: e.shield?.vs ?? 'all', reflect: e.reflect, counter, critGuard: e.critGuard, breakHeal: e.shield?.breakHeal });
    if (value > 0) { self.barriersUsed = (self.barriersUsed ?? 0) + 1; self.barriersValue = (self.barriersValue ?? 0) + value; }
    if (value) notes.push(t('core.combat.shield_note', { value: Math.floor(value) }));
    if (counter) notes.push(t('core.combat.counter_note'));
  }
  if (e.dodge) self.dodge = e.dodge.base + stat(self, 'luck') * e.dodge.perLuck;
  if (e.heal) {
    const heal = Math.floor((e.heal.base + stat(self, 'resistance') * e.heal.perRes + (self.maxHp * e.heal.pctMax) / 100) * (e.heal.lowBonus && self.hp < (self.maxHp * e.heal.lowBonus.threshold) / 100 ? 1 + e.heal.lowBonus.pct / 100 : 1) * Math.max(0, 1 + stat(self, 'healing') / 100));
    const done = Math.min(heal, self.maxHp - self.hp);
    self.hp += done;
    if (e.heal.turns > 1) self.hots.push({ hp: heal, mana: 0, turns: e.heal.turns - 1 });
    notes.push(t('core.combat.heal_note', { amount: done }));
  }
  if (e.mana) {
    const gain = Math.floor(e.mana.flat + (self.maxMana * e.mana.pctMax) / 100);
    self.mana = Math.min(self.maxMana, self.mana + gain);
    if (e.mana.turns > 1) self.hots.push({ hp: 0, mana: gain, turns: e.mana.turns - 1 });
    notes.push(t('core.combat.mana_note', { amount: gain }));
  }
  if (e.drain) { const d = Math.min(foe.mana, e.drain); foe.mana -= d; self.mana = Math.min(self.maxMana, self.mana + d); notes.push(t('core.combat.drain_note', { amount: d })); }
  if (e.agony && !foe.immune) foe.agony = { damage: Math.floor(e.agony.base + stat(self, 'power') * e.agony.per), turns: e.agony.turns };
  if (e.dot && !foe.immune) for (let i = 0; i < e.dot.stacks; i++) foe.dots.push({ ...e.dot });
  if (e.stun && !foe.immune && rng() * 100 < stat(self, 'luck') * 0.35) { foe.stunned = true; notes.push(t('core.combat.stun_note')); }
  if (e.mods.length) notes.push(t('core.combat.mods_note'));
  log.push(t('core.combat.card_play', { turn, name: self.name, card: cardName(card.id), notes: notes.length ? ` — ${notes.join(', ')}` : '' }));
}

function startTurn(f: Fighter, turn: number, log: string[]) {
  f.shields.forEach((s) => s.turns--);
  f.shields = f.shields.filter((s) => s.turns > 0);
  f.dodge = 0; f.guard = 0;
  const dot = f.dots.reduce((a, d) => a + d.perTurn, 0);
  if (dot) { f.hp -= dot; log.push(t('core.combat.dot', { turn, name: f.name, damage: dot })); }
  f.dots.forEach((d) => d.turns--);
  f.dots = f.dots.filter((d) => d.turns > 0);
  for (const h of f.hots) { f.hp = Math.min(f.maxHp, f.hp + (f.hp > 0 ? h.hp : 0)); f.mana = Math.min(f.maxMana, f.mana + h.mana); h.turns--; }
  f.hots = f.hots.filter((h) => h.turns > 0);
  f.mods.forEach((m) => m.turns--);
  f.mods = f.mods.filter((m) => m.turns > 0);
  if (f.agony && --f.agony.turns < 0) f.agony = undefined;
  if (f.immune) f.immune--;
}

function draw(f: Fighter, rng: Rng) {
  if (!f.pile.length) f.pile = [...f.deck];
  return f.pile.splice(Math.floor(rng() * f.pile.length), 1)[0];
}

/** Dano mágico da intervenção por Waifu [PROV] (Nv × perLevel + Poder × perPower).
 * Brenna herdou os valores da Kaelen; a Sabotagem da Mina é mais fraca em
 * dano e destrói metade da barreira do alvo (decisão do Pablo, 10/12/2026);
 * Fenra e Elara herdam os da Ignis-Lia; Kassia herda os da Morgana. */
const WAIFU_DAMAGE: Record<string, { perLevel: number; perPower: number }> = {
  brenna: { perLevel: 7.6, perPower: 9 },
  mina: { perLevel: 6, perPower: 7 },
  fenra: { perLevel: 9.6, perPower: 10.8 },
  elara: { perLevel: 9.6, perPower: 10.8 },
  kassia: { perLevel: 11.2, perPower: 12 },
};
/** Barreira da intervenção por Waifu [PROV] (Nv × perLevel + Resistência × perResistance).
 * Só a Fenra cria barreira (física, a Guarda da Matilha); a Brenna não
 * cria barreira — a intervenção dela é dano + enfraquecer o alvo. A Mina
 * também não cria: a Sabotagem dela destrói metade da barreira do alvo. */
const WAIFU_BARRIER: Record<string, { perLevel: number; perResistance: number }> = {
  fenra: { perLevel: 6.4, perResistance: 8.4 },
};

/** Intervenção da companheira (Opção 2, Fase 1; ritmo novo na 0.6.32):
 * repetida, a cada `interval` turnos da Waifu — primeira no turno do
 * intervalo (Mina já no 3, Kassia no 8), depois nos múltiplos — sempre no
 * início do turno do jogador. A Elowen só age com HP < 30% no turno do
 * intervalo; sem isso ela espera o próximo intervalo. Devolve se agiu
 * (o chamador marca o `Frame` a partir disso).
 * Não dispara se a luta já acabou (o chamador verifica `over()` antes) e
 * dispara mesmo se o jogador estiver atordoado (a companheira age sozinha).
 * Valores [PROV], escalados pela afinidade. Reusa `hurt()`, dots, hots,
 * shields e mods existentes; registra uma linha no log (chave i18n). */
function triggerWaifu(self: Fighter, foe: Fighter, turn: number, log: string[]): boolean {
  const w = self.waifu;
  if (!w) return false;
  const def = WAIFU_BY_ID[w.id as keyof typeof WAIFU_BY_ID];
  if (!def) return false;
  if (turn % def.interval !== 0) return false;
  if (def.lowHp && self.hp >= self.maxHp * 0.3) return false;
  const scale = affinityScale(w.affinity);
  const base = { turn, name: self.name, waifu: waifuName(w.id) };
  const power = stat(self, 'power');
  const resistance = stat(self, 'resistance');
  if (w.id === 'elowen') {
    // Cura 25% do HP máx + purifica debuffs.
    const heal = Math.floor(self.maxHp * 0.25 * scale);
    const done = Math.min(heal, self.maxHp - self.hp);
    self.hp += done;
    self.mods = self.mods.filter((m) => m.target !== 'foe');
    self.dots = [];
    self.agony = undefined;
    log.push(t('core.combat.waifu_heal', { ...base, amount: done }));
    return true;
  }
  const f = WAIFU_DAMAGE[w.id];
  if (w.id === 'kassia') foe.shields = []; // destrói 100% das barreiras antes do dano
  // Mina (Sabotagem, decisão do Pablo, 10/12/2026): destrói metade da
  // barreira atual do alvo ANTES do dano — como a Kassia, para o dano pegar
  // mais no HP. Metade de cada barreira ativa (piso); barreiras zeradas
  // saem e marcam quebra, como quando o `hurt` consome uma barreira até
  // zerar. Sem barreira ativa, `destroyed` fica 0 e a intervenção é só o dano.
  let destroyed = 0;
  if (w.id === 'mina') {
    for (const s of foe.shields) {
      const cut = Math.floor(s.value / 2);
      s.value -= cut;
      destroyed += cut;
      if (s.value <= 0) foe.shieldBroke = true;
    }
    foe.shields = foe.shields.filter((s) => s.value > 0 || s.counter > 0);
  }
  // A intervenção da Waifu não segue a postura do herói (`applyPosture: false`).
  const dealt = hurt(foe, self, Math.floor((w.level * f.perLevel + power * f.perPower) * scale), true, 0, log, false);
  if (w.id === 'elara') {
    // Queimadura (Nv × 1,6/turno por 3 turnos).
    foe.dots.push({ kind: 'burn', perTurn: Math.floor(w.level * 1.6 * scale), turns: 3, stacks: 1 });
    log.push(t('core.combat.waifu_damage', { ...base, damage: dealt }));
  } else if (w.id === 'kassia') {
    log.push(t('core.combat.waifu_shatter', { ...base, target: foe.name, damage: dealt }));
  } else if (w.id === 'fenra') {
    // Guarda da Matilha: barreira só física para o herói.
    const b = WAIFU_BARRIER[w.id];
    const value = Math.floor((w.level * b.perLevel + resistance * b.perResistance) * scale);
    self.shields.push(
      { value, turns: 1, vs: 'physical', reflect: 0, counter: 0, critGuard: 0 },
    );
    // Uma barreira só no placar (o log anuncia um valor só e a maior
    // barreira ativa é esse valor) — alimenta as estatísticas da arena.
    self.barriersUsed = (self.barriersUsed ?? 0) + 1; self.barriersValue = (self.barriersValue ?? 0) + value;
    log.push(t('core.combat.waifu_guard', { ...base, damage: dealt, value }));
  } else if (w.id === 'mina') {
    // Sabotagem: dano + metade da barreira destruída; sem barreira ativa
    // (nada destruído), só o dano — linha simples, sem afirmar quebra que
    // não houve. Nunca aplica o mod de −20% Poder (esse ficou só na Brenna).
    if (destroyed > 0) {
      log.push(t('core.combat.waifu_barrier_break', { ...base, damage: dealt, target: foe.name, value: destroyed }));
    } else {
      log.push(t('core.combat.waifu_damage', { ...base, damage: dealt }));
    }
  } else {
    // Brenna: −20% Poder do alvo por 2 turnos (turns 3: a contagem cai
    // no início do turno do alvo, então cobre o turno da intervenção e o
    // seguinte). Sem barreira: a intervenção dela é dano + enfraquecer,
    // não proteger.
    foe.mods.push({ target: 'foe', stat: 'power', value: -20, flat: false, turns: 3 });
    log.push(t('core.combat.waifu_weaken', { ...base, damage: dealt, target: foe.name }));
  }
  return true;
}

/** Governança do chefe (Opção 2, Fase 4): 1x por luta, no início do turno
 * do chefe no turno 8 — espelho da intervenção da Waifu (Fase 1), que
 * dispara no início do turno do jogador (a Waifu, desde a 0.6.32, repete
 * a cada `interval` turnos; a Governança segue 1x por luta). Não dispara
 * (o chamador verifica `over()` antes) e dispara mesmo se o chefe estiver
 * atordoado (o chefe age sozinho, como a Waifu). A Governança é o ataque
 * do próprio chefe, então a postura do herói se aplica ao dano recebido
 * (`hurt` com o padrão `applyPosture: true`) — diferente da intervenção
 * da Waifu, que age sozinha e não segue a postura. Valores [PROV]. */
export function triggerGovernance(self: Fighter, foe: Fighter, turn: number, log: string[]) {
  if (!self.boss || self.governanceUsed) return;
  const gov = self.monsterId ? GOVERNANCE_BY_MONSTER[self.monsterId] : undefined;
  if (!gov || turn < 8) return;
  self.governanceUsed = true;
  const base = { turn, name: self.name, governance: governanceName(gov.id) };
  const dealt = hurt(foe, self, gov.damage, gov.magic, 0, log);
  if (gov.weaken) {
    // +1 porque a contagem diminui no início do turno de quem carrega o
    // efeito (mesmo padrão de `playCard`): turns 4 cobre 3 turnos do herói.
    foe.mods.push(
      { target: 'foe', stat: 'power', value: -gov.weaken.power, flat: false, turns: gov.weaken.turns + 1 },
      { target: 'foe', stat: 'resistance', value: -gov.weaken.resistance, flat: false, turns: gov.weaken.turns + 1 },
    );
    log.push(t('core.combat.governance_weaken', { ...base, damage: dealt, target: foe.name }));
  } else if (gov.burn) {
    foe.dots.push({ kind: 'burn', perTurn: gov.burn.perTurn, turns: gov.burn.turns, stacks: 1 });
    log.push(t('core.combat.governance_burn', { ...base, damage: dealt }));
  } else {
    log.push(t('core.combat.governance_damage', { ...base, damage: dealt }));
  }
}

/** Um passo da luta, usado para reproduzir o combate na tela. `waifu`
 * marca o passo da intervenção da companheira; `shield` é a maior barreira
 * ativa de cada lado ao fim do passo; `shieldBroke` marca que uma barreira
 * quebrou neste passo; `crit` marca que a carta causou ao menos um acerto
 * crítico. `barriers` fotografa os totais acumulados de barreiras de cada
 * lado no passo, para as estatísticas (notas de arena, GDD 0.6.30).
 * Só apresentação: gatilho, valores, afinidade e dano não mudam,
 * e nenhum dos campos vai para o save. */
/** Totais acumulados de barreiras no passo (notas de arena, GDD 0.6.30):
 * quantas barreiras cada lado ergueu, com que valor total e quanto dano
 * absorveram — fotografados do lutador no `Frame`, só para as estatísticas. */
export interface FrameBarriers { used: [number, number]; value: [number, number]; absorbed: [number, number]; }
export interface Frame { turn: number; side: 'player' | 'enemy'; card?: string; text: string; hp: [number, number]; mana: [number, number]; waifu?: string; shield?: [number, number]; shieldBroke?: boolean; crit?: boolean; barriers?: FrameBarriers; cardValues?: CardValueLine[]; }
export interface Side { name: string; maxHp: number; maxMana: number; hp: number; mana: number; }

export function simulate(player: Fighter, enemy: Fighter, rng: Rng = Math.random) {
  const log: string[] = [];
  const frames: Frame[] = [];
  const side = (f: Fighter): Side => ({ name: f.name, maxHp: f.maxHp, maxMana: f.maxMana, hp: f.hp, mana: f.mana });
  const start: [Side, Side] = [side(player), side(enemy)];
  let turn = 0;
  /** Maior barreira ativa do lutador (o valor que o log anuncia quando a
   * carta é jogada — `barreira de {value}` — é o de um único escudo; a soma
   * contaria duas vezes as duas barreiras que a intervenção antiga da
   * Freya/Kaelen criava, uma física e uma mágica — hoje só a Fenra cria
   * barreira, e é só física, então a soma não se aplica mais, mas o
   * `topShield` continua sendo o maior escudo único). */
  const topShield = (f: Fighter) => f.shields.reduce((a, s) => Math.max(a, s.value), 0);
  const record = (actor: Fighter, from: number, card?: string, waifu?: string) => {
    // Consome os transitórios do passo mesmo quando ele não gera entrada
    // no log (e, portanto, não vira `Frame`): sem isso a quebra ou o
    // crítico vazariam para o passo seguinte.
    const broke = player.shieldBroke || enemy.shieldBroke;
    player.shieldBroke = false; enemy.shieldBroke = false;
    const crit = (actor.crits ?? 0) > 0;
    actor.crits = 0;
    const values = card ? actor.lastCardValues : undefined;
    actor.lastCardValues = undefined;
    if (log.length === from) return;
    const frame: Frame = { turn, side: actor === player ? 'player' : 'enemy', card, text: log.slice(from).join(' '), hp: [Math.max(0, Math.floor(player.hp)), Math.max(0, Math.floor(enemy.hp))], mana: [Math.floor(player.mana), Math.floor(enemy.mana)] };
    if (waifu) frame.waifu = waifu;
    if (values?.length) frame.cardValues = values;
    const shield: [number, number] = [topShield(player), topShield(enemy)];
    if (shield[0] > 0 || shield[1] > 0) frame.shield = shield;
    if (broke) frame.shieldBroke = true;
    if (crit) frame.crit = true;
    const barriers: FrameBarriers = { used: [player.barriersUsed ?? 0, enemy.barriersUsed ?? 0], value: [player.barriersValue ?? 0, enemy.barriersValue ?? 0], absorbed: [player.barriersAbsorbed ?? 0, enemy.barriersAbsorbed ?? 0] };
    if (barriers.used[0] + barriers.used[1] + barriers.absorbed[0] + barriers.absorbed[1] > 0) frame.barriers = barriers;
    frames.push(frame);
  };
  const over = () => player.hp <= 0 || enemy.hp <= 0;
  const end = (outcome: Outcome) => ({ outcome, turns: turn, log, frames, start });
  while (turn < 50) {
    turn++;
    for (const [self, foe] of [[player, enemy], [enemy, player]] as const) {
      let mark = log.length;
      startTurn(self, turn, log);
      record(self, mark);
      if (over()) break;
      if (self === player) {
        mark = log.length;
        const fired = triggerWaifu(self, foe, turn, log);
        record(self, mark, undefined, fired ? self.waifu?.id : undefined);
        if (over()) break;
      }
      if (self === enemy) {
        mark = log.length;
        triggerGovernance(self, foe, turn, log);
        record(self, mark);
        if (over()) break;
      }
      mark = log.length;
      if (self.stunned) { self.stunned = false; log.push(t('core.combat.stunned', { turn, name: self.name })); record(self, mark); continue; }
      const card = draw(self, rng);
      foe.lastTaken = 0;
      const fled = playCard(self, foe, card, turn, rng, log) === 'fled';
      record(self, mark, card.id);
      if (fled) return end('fled');
      if (card.id === 'basic_14_ambush' && turn === 1 && !over()) {
        const extra = draw(self, rng);
        mark = log.length;
        playCard(self, foe, extra, turn, rng, log);
        record(self, mark, extra.id);
      }
      if (over()) break;
    }
    if (over()) return end(player.hp > 0 ? 'victory' : 'defeat');
  }
  return end('draw');
}

/** Estatísticas da luta a partir dos `Frame`s (notas de arena, GDD 0.6.30):
 * dano causado/recebido é a perda bruta de HP do oponente/de si (a cura não
 * desconta dano); barreiras vêm dos totais acumulados no último `Frame` que
 * os carrega; críticos, cartas e intervenções contam os passos marcados. */
export interface FightSideStats { damageDealt: number; damageTaken: number; barriersUsed: number; barrierValue: number; barrierAbsorbed: number; crits: number; cardsPlayed: number; waifuInterventions: number; }
export interface FightStats { turns: number; player: FightSideStats; enemy: FightSideStats; }
export function fightStats(frames: Frame[], start: [Side, Side]): FightStats {
  const blank = (): FightSideStats => ({ damageDealt: 0, damageTaken: 0, barriersUsed: 0, barrierValue: 0, barrierAbsorbed: 0, crits: 0, cardsPlayed: 0, waifuInterventions: 0 });
  const stats: FightStats = { turns: 0, player: blank(), enemy: blank() };
  const prevHp: [number, number] = [start[0].hp, start[1].hp];
  for (const f of frames) {
    stats.turns = Math.max(stats.turns, f.turn);
    const loss: [number, number] = [Math.max(0, prevHp[0] - f.hp[0]), Math.max(0, prevHp[1] - f.hp[1])];
    stats.player.damageTaken += loss[0]; stats.enemy.damageDealt += loss[0];
    stats.enemy.damageTaken += loss[1]; stats.player.damageDealt += loss[1];
    prevHp[0] = f.hp[0]; prevHp[1] = f.hp[1];
    if (f.crit) (f.side === 'player' ? stats.player : stats.enemy).crits++;
    if (f.card) (f.side === 'player' ? stats.player : stats.enemy).cardsPlayed++;
    if (f.waifu) stats.player.waifuInterventions++;
    if (f.barriers) {
      stats.player.barriersUsed = f.barriers.used[0]; stats.enemy.barriersUsed = f.barriers.used[1];
      stats.player.barrierValue = f.barriers.value[0]; stats.enemy.barrierValue = f.barriers.value[1];
      stats.player.barrierAbsorbed = f.barriers.absorbed[0]; stats.enemy.barrierAbsorbed = f.barriers.absorbed[1];
    }
  }
  return stats;
}

/** Revanche (notas de arena, GDD 0.6.30): `''` = pode lutar de novo contra
 * o mesmo monstro; `'boss'` = chefe em cooldown — o botão nem aparece
 * (o cooldown global de 12 h é do Lote 2: com ele expirado, a revanche
 * contra chefe segue as guardas normais); qualquer outra string = motivo
 * para o botão ficar desabilitado (a guarda existente da caça: HP < 25% ou
 * sem deck; ou Mana abaixo da carta mais barata do deck — com Mana 0 as
 * cartas viram Golpe Exausto, então a revanche exige ao menos uma carta jogável). */
export function rematchBlock(c: Character, monsterId: string): string {
  if (findMonsterById(monsterId).monster.boss && bossCooldownLeft(c) > 0) return 'boss';
  const blocked = huntBlock(c);
  if (blocked) return blocked;
  const cheapest = Math.min(...c.deck.map((id) => CARD_BY_ID.get(id)?.mana ?? 0));
  if (c.mana < cheapest) return t('core.error.low_mana_hunt');
  return '';
}

export function huntBlock(c: Character, now = Date.now()) {
  // Clone (Luta Contínua, Lote 3): o trabalho do clone não trava o herói —
  // com o Clone ativo, o herói luta (manual ou contínua) enquanto o clone
  // trabalha; sem clone, qualquer trabalho em andamento trava a caça. O
  // `now` explícito é para os testes (o relógio do jogo é `Date.now()`).
  // Antes deste lote o `huntBlock` travava até a luta contínua com o clone
  // trabalhando — a segunda fila do Lote 2b não funcionava nesse sentido.
  if (c.idle && !(c.idle.owner === 'clone' && c.clone && now < c.clone.expiresAt)) return t('core.error.stop_work_hunt');
  if (c.idleFight) return t('core.error.stop_fight_hunt');
  if (!c.deck.length) return t('core.error.no_deck');
  if (c.hp < c.maxHp * 0.25) return t('core.error.low_hp_hunt');
  return '';
}

/** Cooldown global do chefe (Luta Contínua, Lote 2 — GDD 0.6.30, decisão
 * D11): 12 h a partir do início da luta, valendo para TODOS os chefes —
 * lutou contra um chefe, todos ficam travados por 12 h (a luta com o chefe
 * é única). A tentativa bloqueada não reinicia o relógio: `hunt()` só grava
 * `bossFoughtAt` quando a luta realmente começa. */
export const BOSS_COOLDOWN_MS = 12 * 3600_000;
export const bossCooldownLeft = (c: Character, now = Date.now()) =>
  c.bossFoughtAt === undefined ? 0 : Math.max(0, c.bossFoughtAt + BOSS_COOLDOWN_MS - now);
/** Tempo restante do cooldown no formato `h:mm:ss` (mesmo formato do relógio do trabalho). */
export const formatCooldown = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function playerFighter(c: Character, foe: Monster, posture?: BattlePosture): Fighter {
  const npcGuard = c.goddessBonus === 'worker' && foe.npc;
  const waifu = c.waifu ? WAIFU_BY_ID[c.waifu as keyof typeof WAIFU_BY_ID] : undefined;
  const mods: Mod[] = [];
  if (npcGuard) mods.push({ target: 'self', stat: 'resistance', value: 10, flat: false, turns: 999 });
  if (waifu) mods.push(...waifuPassiveMods(waifu.id));
  // Postura de batalha (Opção 2, Fase 2): o parâmetro vence a postura
  // guardada no save; sem nenhum dos dois, Equilibrado (1/1).
  const mults = BATTLE_POSTURE_MULTS[isBattlePosture(posture) ? posture : battlePostureOf(c)];
  return makeFighter({
    name: c.name, hp: c.hp, maxHp: c.maxHp, mana: c.mana, maxMana: c.maxMana, power: c.power, resistance: c.resistance,
    luck: c.luck + effectBonus(c, 'luck'), deck: c.deck.map((id) => CARD_BY_ID.get(id)!).filter(Boolean),
    damageBonus: effectBonus(c, 'ATK') + (c.goddessBonus === 'divine_power' ? (foe.boss ? 20 : 15) : 0),
    mods,
    critDamageBonus: waifu?.id === 'kassia' ? 10 : 0,
    dealtMul: mults.dealt, takenMul: mults.taken,
    waifu: waifu ? { id: waifu.id, affinity: affinityOf(c, waifu.id), level: c.level } : undefined,
  });
}

/** Tendência do deck de um monstro, para o reconhecimento na tela de Caçar
 * (Opção 2, Fase 2): amostra determinística do deck procedural — o mesmo
 * `buildMonster` da luta, com um RNG de semente fixa derivada do ID do
 * monstro (a luta real sorteia; o reconhecimento mostra a tendência, não o
 * deck exato da próxima luta). Cartas de ataque contam como físicas ou
 * mágicas (`isMagic`); as demais contam como suporte. Dominante é o tipo de
 * ataque com 60% ou mais das cartas de ataque; sem maioria, equilibrado. */
export interface DeckTendency { physical: number; magical: number; support: number; dominant: 'physical' | 'magical' | 'balanced'; }
const hashSeed = (id: string) => { let h = 2166136261; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function scoutMonsterDeck(monster: Monster, region: Region | undefined, deckSize = 20): DeckTendency {
  const deck = buildMonster(monster, region, deckSize, seeded(hashSeed(monster.id))).deck;
  let physical = 0, magical = 0, support = 0;
  for (const card of deck) {
    if (parseEffect(card).damage) (isMagic(card) ? magical++ : physical++);
    else support++;
  }
  const attacks = physical + magical;
  const dominant: DeckTendency['dominant'] = attacks === 0 ? 'balanced' : physical / attacks >= 0.6 ? 'physical' : magical / attacks >= 0.6 ? 'magical' : 'balanced';
  return { physical, magical, support, dominant };
}

export const goldReward = (m: Monster) => Math.floor((8 + m.level * 4) * (m.boss ? 5 : 1));
export const xpReward = (m: Monster) => Math.floor((35 + m.level * 15) * (m.boss ? 4 : 1));

/** Resultado puro de uma luta: tudo o que a luta decide, sem escrever no
 * save, sem notificações e sem transações do extrato (esses efeitos
 * colaterais ficam com `fight()`). Determinístico: mesma entrada + mesmo
 * `rng` → mesmo resultado — é o núcleo que a luta contínua (Lote 2) vai
 * re-simular luta a luta. `notices` e `transactions` são descritores na
 * ordem em que `fight()` os aplica (a notificação de level-up antes do
 * aviso de HP baixo, como antes); `character` já traz ouro, XP, nível,
 * HP/Mana, inventário, afinidade e stats finais. */
export interface FightDrop { id: string; qty: number; value: number; }
export interface FightNotice { key: string; category: NoticeCategory; priority: 1 | 2 | 3; params?: Params; action?: NoticeAction; }
export interface FightTransaction { key: string; params?: Params; amount: number; }
export interface FightResolution {
  outcome: Outcome; turns: number; log: string[]; frames: Frame[]; start: [Side, Side];
  summary: string[]; character: Character; notices: FightNotice[]; transactions: FightTransaction[];
  gold: number; xp: number; levels: number; drop?: FightDrop;
}
/** Opções do núcleo puro. `grantAffinity: false` é o que a luta contínua
 * usa (decisão D5: a Waifu participa, mas a contínua não dá afinidade);
 * a luta manual usa o padrão (`true`). `skipGuards: true` é o que a luta
 * contínua usa a partir da 2ª luta da sequência (decisão D3: dentro da
 * sequência não há piso de HP — a guarda de entrada só vale para a 1ª luta). */
export interface ResolveFightOptions { grantAffinity?: boolean; skipGuards?: boolean; }

/** Núcleo puro da luta (Luta Contínua, Lote 1 — GDD 0.6.30): simula a luta
 * e calcula todas as consequências, sem nenhum efeito colateral — não
 * escreve no save, não emite notificações, não registra transações, não
 * lê o relógio nem sorteia IDs. A ordem dos sorteios é a mesma de antes
 * (`simulate()` primeiro, depois a chance de drop e a quantidade), então
 * o mesmo `rng` com semente dá o mesmo resultado que `fight()` dava.
 * A postura de batalha (Opção 2, Fase 2) pode vir por parâmetro ou da
 * postura guardada no save do herói (`playerFighter` resolve o padrão). */
export function resolveFight(c: Character, monsterId: string, rng: Rng = Math.random, posture?: BattlePosture, options: ResolveFightOptions = {}): FightResolution {
  if (!options.skipGuards) {
    const blocked = huntBlock(c);
    if (blocked) throw Error(blocked);
  }
  const { monster, region } = findMonsterById(monsterId);
  const player = playerFighter(c, monster, posture);
  const result = simulate(player, buildMonster(monster, region, player.deck.length, rng), rng);
  const summary: string[] = [];
  const notices: FightNotice[] = [];
  const transactions: FightTransaction[] = [];
  let n: Character = { ...c, hp: Math.max(1, Math.floor(player.hp)), mana: Math.max(0, Math.floor(player.mana)) };
  let gold = 0, xp = 0, levels = 0;
  let drop: FightDrop | undefined;
  const won = result.outcome === 'victory';
  if (won) {
    gold = goldReward(monster);
    xp = Math.floor(xpReward(monster) * (1 + effectBonus(c, 'XP') / 100));
    // Subida de nível (mesma conta de `addXp`, sem a notificação — ela vira
    // um descritor): XP acumulado, novo nível, HP e Mana cheios no novo máximo.
    let xpLeft = c.xp + xp, level = c.level, free = c.freeAttributePoints;
    while (level < 100 && xpLeft >= xpToNext(level)) { xpLeft -= xpToNext(level); level++; free++; levels++; }
    if (level >= 100) xpLeft = 0;
    if (levels) {
      const cards = getCardsForClass(c.gameClass).filter((x) => x.level > c.level && x.level <= level).length;
      notices.push({ key: 'level.up', category: 'character', priority: 2, params: { level, levels, cards, count: levels }, action: 'personagem' });
      const maxHp = maxHpFor(c.gameClass, level), maxMana = maxManaFor(c.gameClass, level);
      n = { ...n, xp: xpLeft, level, freeAttributePoints: free, maxHp, maxMana, hp: maxHp, mana: maxMana };
    } else {
      n = { ...n, xp: xpLeft };
    }
    n = { ...n, gold: Math.max(0, c.gold + gold) };
    transactions.push({ key: 'wallet.victory', params: { monster: monster.id }, amount: gold });
    summary.push(t('core.combat.victory_summary', { turns: result.turns, gold, xp, count: result.turns }));
    const chance = Math.min(0.95, 0.45 + player.luck * 0.003 + (c.goddessBonus === 'wealth' ? 0.15 : 0));
    if (monster.drop && rng() < chance) {
      const qty = rng() < player.luck / 200 ? 2 : 1;
      drop = { id: monster.drop, qty, value: Math.max(3, monster.level * 2) * (monster.boss ? 5 : 1) };
      n = addItem(n, drop.id, 'drops', qty, drop.value);
      summary.push(t('core.combat.drop', { qty, item: itemName(drop.id) }));
    }
    // Afinidade por pontos (0.6.32, decisão do Pablo): +10 pontos por
    // vitória com a Waifu equipada, teto 10.000 (5 estrelas) — salvo quando
    // `grantAffinity: false` (luta contínua, decisão D5).
    if (c.waifu && options.grantAffinity !== false) {
      const next = Math.min(AFFINITY_MAX_POINTS, affinityPointsOf(c, c.waifu) + AFFINITY_POINTS_PER_WIN);
      n = { ...n, waifuAffinityPoints: { ...n.waifuAffinityPoints, [c.waifu]: next } };
    }
  } else if (result.outcome === 'defeat') {
    const lost = c.gold < 10 ? 0 : Math.floor(c.gold * 0.1);
    if (lost) transactions.push({ key: 'wallet.defeat_penalty', amount: -lost });
    n = { ...n, gold: Math.max(0, c.gold - lost), hp: 1, city: 'Verena' };
    notices.push({ key: 'combat.death', category: 'guild', priority: 3, params: { monster: monster.id, city: c.city, gold: lost }, action: 'cidade' });
    summary.push(t('core.combat.defeat_summary', { gold: lost }));
  } else summary.push(result.outcome === 'fled' ? t('core.combat.fled_summary') : t('core.combat.draw_summary'));
  n = countStats(n, { fights: 1, wins: won ? 1 : 0, losses: result.outcome === 'defeat' ? 1 : 0, draws: result.outcome === 'draw' ? 1 : 0, fled: result.outcome === 'fled' ? 1 : 0, bosses: won && monster.boss ? 1 : 0, goldEarned: won ? gold : 0 });
  if (result.outcome !== 'defeat' && n.hp < n.maxHp * 0.25) notices.push({ key: 'combat.lowhp', category: 'guild', priority: 3, params: { hp: n.hp }, action: 'cidade' });
  return { outcome: result.outcome, turns: result.turns, log: result.log, frames: result.frames, start: result.start, summary, character: n, notices, transactions, gold, xp, levels, drop };
}

/** Aplica os descritores de uma resolução pura (notificações e transações
 * do extrato, na mesma ordem) — o que `fight()` faz depois de
 * `resolveFight()` e o que a luta contínua faz ao encerrar a sequência
 * (`finishFight()` aplica os descritores de todas as lutas da sequência). */
export function applyFightResolution(n: Character, r: Pick<FightResolution, 'notices' | 'transactions'>): Character {
  let out = n;
  for (const tx of r.transactions) {
    out = { ...out, transactions: [{ label: t(tx.key, resolveParams(tx.params ?? {})), key: tx.key, params: tx.params, amount: tx.amount, at: Date.now() }, ...out.transactions].slice(0, 20) };
  }
  for (const no of r.notices) out = notice(out, no.key, no.category, no.priority, no.params, no.action);
  return out;
}

/** Luta completa e aplica consequências no personagem (recompensas, morte, avisos).
 * A postura de batalha (Opção 2, Fase 2) pode vir por parâmetro ou da postura
 * guardada no save do herói (`playerFighter` resolve o padrão). O cálculo
 * vive em `resolveFight()` (puro); aqui só se aplicam os descritores dele —
 * as transações do extrato e as notificações, na mesma ordem de antes. */
export function fight(c: Character, monsterId: string, rng: Rng = Math.random, posture?: BattlePosture) {
  const r = resolveFight(c, monsterId, rng, posture);
  return { character: applyFightResolution(r.character, r), outcome: r.outcome, summary: r.summary, log: r.log, frames: r.frames, start: r.start };
}
