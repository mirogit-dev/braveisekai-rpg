/** Combate automático por cartas (GDD 0.2): turnos alternados, sorteio sem reposição, até 50 turnos. */
import type { Card, Character } from './types';
import { ALL_CARDS, CARD_BY_ID, addGold, addItem, addXp, countStats, effectBonus, notice } from './rules';
import { parseEffect, type Dot, type Mod, type Stat } from './effects';
import { t } from './i18n';
import { cardName, itemName, monsterName } from './data-names';
import { findMonsterById, type Monster, type Region } from './monsters';

export type Rng = () => number;
export type Outcome = 'victory' | 'defeat' | 'draw' | 'fled';
interface Shield { value: number; turns: number; vs: 'all' | 'physical' | 'magical'; reflect: number; counter: number; critGuard: number; breakHeal?: number; }
export interface Fighter {
  name: string; hp: number; maxHp: number; mana: number; maxMana: number; power: number; resistance: number; luck: number;
  deck: Card[]; pile: Card[]; shields: Shield[]; dots: Dot[]; mods: Mod[]; dodge: number; stunned: boolean; immune: number;
  agony?: { damage: number; turns: number }; hots: { hp: number; mana: number; turns: number }[];
  potions: number; lastTaken: number; damageBonus: number; guard: number; boss: boolean; npc: boolean;
}

export function makeFighter(p: Partial<Fighter> & Pick<Fighter, 'name' | 'hp' | 'maxHp' | 'mana' | 'maxMana' | 'power' | 'resistance' | 'luck' | 'deck'>): Fighter {
  return { pile: [], shields: [], dots: [], mods: [], dodge: 0, stunned: false, immune: 0, hots: [], potions: 0, lastTaken: 0, damageBonus: 0, guard: 0, boss: false, npc: false, ...p };
}

/** Monstro segue a lógica de personagem: mesmos pontos de atributo, cartas por nível e deck do mesmo tamanho. */
export function buildMonster(monster: Monster, region: Region | undefined, deckSize: number, rng: Rng): Fighter {
  const L = monster.level;
  const points = 8 + L;
  const boss = !!monster.boss;
  const classes = monster.classes ?? region?.classes ?? ['basic', 'physical'];
  const usable = ALL_CARDS.filter((c) => classes.includes(c.class) && c.level <= L && c.mana <= 40 + L * 7);
  const attacks = usable.filter((c) => parseEffect(c).damage).sort((a, b) => b.level - a.level);
  const others = usable.filter((c) => !parseEffect(c).damage && c.id !== 'basic_15_smoke_bomb' && c.id !== 'basic_05_mana_pot').sort((a, b) => b.level - a.level);
  const pick = (pool: Card[]) => pool[Math.floor(rng() * Math.min(pool.length, 6))];
  const deck = Array.from({ length: deckSize }, (_, i) => (i % 3 === 2 && others.length ? pick(others) : pick(attacks)));
  const hp = Math.round((230 + L * 48) * (boss ? 2 : 1));
  const mana = Math.round((250 + L * 55) * (boss ? 1.5 : 1));
  const cap = (v: number) => Math.min(100, Math.round(v * (boss ? 1.2 : 1)));
  return makeFighter({ name: monsterName(monster.id), hp, maxHp: hp, mana, maxMana: mana, power: cap(points * 0.45), resistance: cap(points * 0.35), luck: cap(points * 0.2), deck, boss, npc: !!monster.npc });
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

/** Aplica dano passando por esquiva e barreiras. `ignore` é a fração (%) que atravessa a defesa. */
function hurt(target: Fighter, attacker: Fighter, amount: number, magic: boolean, ignore: number, log: string[]) {
  const through = (amount * ignore) / 100;
  let blockable = amount - through;
  let returned = 0;
  for (const s of target.shields) {
    if (blockable <= 0) break;
    if (s.vs !== 'all' && (s.vs === 'magical') !== magic) continue;
    const used = Math.min(s.value, blockable);
    s.value -= used;
    blockable -= used;
    returned += (used * s.reflect) / 100 + s.counter;
    s.counter = 0;
    if (s.value <= 0 && s.breakHeal) { target.hp = Math.min(target.maxHp, target.hp + s.breakHeal); s.breakHeal = 0; }
  }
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

  if (card.id === 'basic_05_mana_pot' || card.id === 'bless_24_mana_spring') {
    if (self.potions >= 2) { log.push(t('core.combat.no_uses', { turn, name: self.name, card: cardName(card.id) })); return; }
    self.potions++;
  }
  if ((card.id === 'basic_04_heal_pot' && self.hp >= self.maxHp) || (card.id === 'basic_05_mana_pot' && self.mana >= self.maxMana)) {
    self.shields.push({ value: 50, turns: 1, vs: 'all', reflect: 0, counter: 0, critGuard: 0 });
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
  if (card.id === 'reneg_44_dark_pact') self.hp -= Math.floor(self.hp * 0.08);

  if (e.damage) {
    const ambush = card.id === 'basic_14_ambush' && turn === 1 ? 35 : 0;
    let total = 0, crits = 0;
    for (let h = 0; h < e.damage.hits; h++) {
      if (foe.dodge && rng() * 100 < foe.dodge) { notes.push(t('core.combat.dodged')); foe.dodge = 0; continue; }
      let dmg = e.damage.base + stat(self, e.damage.scale) * e.damage.per;
      const b = e.bonus;
      if (b && ((b.when === 'foeLow' && foe.hp < (foe.maxHp * b.threshold) / 100) || (b.when === 'selfLow' && self.hp < (self.maxHp * b.threshold) / 100) ||
        (b.when === 'foeBleeding' && foe.dots.some((d) => d.kind === 'bleed')) || (b.when === 'foePoisoned' && foe.dots.some((d) => d.kind === 'poison')) ||
        (b.when === 'noShield' && !foe.shields.length) || (b.when === 'selfBuffed' && self.mods.some((m) => m.value > 0)))) dmg *= 1 + b.pct / 100;
      if (e.currentHpPct) dmg += foe.boss ? Math.min(800, (foe.hp * e.currentHpPct) / 100) : (foe.hp * e.currentHpPct) / 100;
      dmg += (self.lastTaken * e.lastDamagePct) / 100 + e.perDebuff * (foe.dots.length + foe.mods.filter((m) => m.value < 0).length);
      if (rng() * 100 < stat(self, 'luck') + stat(self, 'crit') + e.critChance + ambush) {
        // Base provisória de 150%; Poder aumenta e Resistência reduz o dano crítico.
        const guard = stat(foe, 'resistance') + foe.shields.reduce((a, s) => Math.max(a, s.critGuard), 0);
        dmg *= 1 + Math.max(0, 50 + stat(self, 'power') + e.critDamage - guard) / 100;
        crits++;
      }
      dmg *= 1 + (self.damageBonus + stat(self, 'damage')) / 100;
      if (foe.guard) dmg *= 1 - foe.guard / 100;
      total += hurt(foe, self, dmg, isMagic(card), e.ignore, log);
    }
    notes.push(crits ? t('core.combat.damage_note_crit', { total }) : t('core.combat.damage_note', { total }));
    if (e.lifesteal) self.hp = Math.min(self.maxHp, self.hp + Math.floor((total * e.lifesteal) / 100));
    if (self.agony) { self.hp -= self.agony.damage; notes.push(t('core.combat.agony', { damage: self.agony.damage })); }
    if (card.id === 'mage_20_chain_storm' && !crits) e.mana = undefined;
  }
  if (card.id === 'reneg_08_hemorrhage') for (const d of foe.dots) if (d.kind === 'bleed') d.perTurn *= 2;

  if (e.shield || e.counter || (e.reflect && !e.damage)) {
    const value = e.shield ? e.shield.base + stat(self, 'resistance') * e.shield.per : 0;
    const counter = e.counter ? e.counter.base + stat(self, e.counter.scale) * e.counter.per : 0;
    self.shields.push({ value, turns: e.shield?.turns ?? 1, vs: e.shield?.vs ?? 'all', reflect: e.reflect, counter, critGuard: e.critGuard, breakHeal: e.shield?.breakHeal });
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

/** Um passo da luta, usado para reproduzir o combate na tela. */
export interface Frame { turn: number; side: 'player' | 'enemy'; card?: string; text: string; hp: [number, number]; mana: [number, number]; }
export interface Side { name: string; maxHp: number; maxMana: number; hp: number; mana: number; }

export function simulate(player: Fighter, enemy: Fighter, rng: Rng = Math.random) {
  const log: string[] = [];
  const frames: Frame[] = [];
  const side = (f: Fighter): Side => ({ name: f.name, maxHp: f.maxHp, maxMana: f.maxMana, hp: f.hp, mana: f.mana });
  const start: [Side, Side] = [side(player), side(enemy)];
  let turn = 0;
  const record = (actor: Fighter, from: number, card?: string) => {
    if (log.length === from) return;
    frames.push({ turn, side: actor === player ? 'player' : 'enemy', card, text: log.slice(from).join(' '), hp: [Math.max(0, Math.floor(player.hp)), Math.max(0, Math.floor(enemy.hp))], mana: [Math.floor(player.mana), Math.floor(enemy.mana)] });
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

export function huntBlock(c: Character) {
  if (c.idle) return t('core.error.stop_work_hunt');
  if (!c.deck.length) return t('core.error.no_deck');
  if (c.hp < c.maxHp * 0.25) return t('core.error.low_hp_hunt');
  return '';
}

export function playerFighter(c: Character, foe: Monster): Fighter {
  const npcGuard = c.goddessBonus === 'worker' && foe.npc;
  return makeFighter({
    name: c.name, hp: c.hp, maxHp: c.maxHp, mana: c.mana, maxMana: c.maxMana, power: c.power, resistance: c.resistance,
    luck: c.luck + effectBonus(c, 'luck'), deck: c.deck.map((id) => CARD_BY_ID.get(id)!).filter(Boolean),
    damageBonus: effectBonus(c, 'ATK') + (c.goddessBonus === 'divine_power' ? (foe.boss ? 20 : 15) : 0),
    mods: npcGuard ? [{ target: 'self', stat: 'resistance', value: 10, flat: false, turns: 999 }] : [],
  });
}

export const goldReward = (m: Monster) => Math.floor((8 + m.level * 4) * (m.boss ? 5 : 1));
export const xpReward = (m: Monster) => Math.floor((35 + m.level * 15) * (m.boss ? 4 : 1));

/** Luta completa e aplica consequências no personagem (recompensas, morte, avisos). */
export function fight(c: Character, monsterId: string, rng: Rng = Math.random) {
  const blocked = huntBlock(c);
  if (blocked) throw Error(blocked);
  const { monster, region } = findMonsterById(monsterId);
  const player = playerFighter(c, monster);
  const result = simulate(player, buildMonster(monster, region, player.deck.length, rng), rng);
  let n: Character = { ...c, hp: Math.max(1, Math.floor(player.hp)), mana: Math.max(0, Math.floor(player.mana)) };
  const summary: string[] = [];
  if (result.outcome === 'victory') {
    const gold = goldReward(monster);
    const xp = Math.floor(xpReward(monster) * (1 + effectBonus(c, 'XP') / 100));
    n = addGold(n, gold, { key: 'wallet.victory', params: { monster: monster.id } });
    n = addXp(n, xp).character;
    summary.push(t('core.combat.victory_summary', { turns: result.turns, gold, xp, count: result.turns }));
    const chance = Math.min(0.95, 0.45 + player.luck * 0.003 + (c.goddessBonus === 'wealth' ? 0.15 : 0));
    if (monster.drop && rng() < chance) {
      const qty = rng() < player.luck / 200 ? 2 : 1;
      n = addItem(n, monster.drop, 'drops', qty, Math.max(3, monster.level * 2) * (monster.boss ? 5 : 1));
      summary.push(t('core.combat.drop', { qty, item: itemName(monster.drop) }));
    }
  } else if (result.outcome === 'defeat') {
    const lost = c.gold < 10 ? 0 : Math.floor(c.gold * 0.1);
    if (lost) n = addGold(n, -lost, { key: 'wallet.defeat_penalty' });
    n = { ...n, hp: 1, city: 'Verena' };
    n = notice(n, 'combat.death', 'guild', 3, { monster: monster.id, city: c.city, gold: lost }, 'cidade');
    summary.push(t('core.combat.defeat_summary', { gold: lost }));
  } else summary.push(result.outcome === 'fled' ? t('core.combat.fled_summary') : t('core.combat.draw_summary'));
  const won = result.outcome === 'victory';
  n = countStats(n, { fights: 1, wins: won ? 1 : 0, losses: result.outcome === 'defeat' ? 1 : 0, draws: result.outcome === 'draw' ? 1 : 0, fled: result.outcome === 'fled' ? 1 : 0, bosses: won && monster.boss ? 1 : 0 });
  if (result.outcome !== 'defeat' && n.hp < n.maxHp * 0.25) n = notice(n, 'combat.lowhp', 'guild', 3, { hp: n.hp }, 'cidade');
  return { character: n, outcome: result.outcome, summary, log: result.log, frames: result.frames, start: result.start };
}
