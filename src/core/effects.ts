/**
 * Traduz o texto de efeito das cartas (copiado do GDD) para dados que o combate entende.
 * Assim, ajustar números no GDD/cards.json não exige mexer no motor.
 */
import type { Card } from './types';

export type Stat = 'power' | 'resistance' | 'luck' | 'crit' | 'cost' | 'damage' | 'healing' | 'sealed';
export type Dot = { kind: 'burn' | 'bleed' | 'poison'; perTurn: number; turns: number; stacks: number };
export type Mod = { target: 'self' | 'foe'; stat: Stat; value: number; flat: boolean; turns: number };
export interface Effect {
  damage?: { base: number; per: number; scale: 'power' | 'resistance'; hits: number };
  shield?: { base: number; per: number; turns: number; vs: 'all' | 'physical' | 'magical'; breakHeal?: number };
  heal?: { base: number; perRes: number; pctMax: number; turns: number; lowBonus?: { pct: number; threshold: number } };
  mana?: { flat: number; pctMax: number; turns: number };
  counter?: { base: number; per: number; scale: 'power' | 'resistance' };
  agony?: { base: number; per: number; turns: number };
  dot?: Dot;
  mods: Mod[];
  critChance: number; critDamage: number; critGuard: number;
  ignore: number; shatter: number; stun: boolean; lifesteal: number; reflect: number;
  bonus?: { pct: number; when: 'foeLow' | 'selfLow' | 'foeBleeding' | 'foePoisoned' | 'noShield' | 'selfBuffed' | 'foeSpecies'; threshold: number; species?: string[]; boss?: boolean };
  currentHpPct: number; lastDamagePct: number; perDebuff: number; selfHpPct: number;
  dodge?: { base: number; perLuck: number };
  cleanse: number; dispel: boolean; immune: number; drain: number;
}

const num = (s: string | undefined) => Number((s ?? '0').replace(/\./g, '').replace(',', '.'));
const N = '(\\d[\\d.]*)';
const scaled = (stat: string) => `${N} \\+ \\(${stat} × ${N}\\)`;
const find = (text: string, pattern: string) => text.match(new RegExp(pattern, 'i'));
const turnsIn = (text: string, fallback: number) => num(text.match(/(?:por|durante) (\d+) turnos?/i)?.[1]) || fallback;

/** Nome da espécie em PT (como aparece no texto da carta) → slug estável de
 * `Monster.species` (Opção 2, Fase 3). "Monstros Míticos" é o nome exibido
 * da espécie `mitico`; "Chefes" não está aqui — vira `boss: true` no bônus. */
const SPECIES_BY_NAME: Record<string, string> = {
  slime: 'slime', fera: 'fera', feras: 'fera', goblin: 'goblin', goblins: 'goblin',
  planta: 'planta', plantas: 'planta', 'morto-vivo': 'morto_vivo', 'mortos-vivos': 'morto_vivo',
  constructo: 'constructo', constructos: 'constructo', mítico: 'mitico', míticos: 'mitico',
  'monstros míticos': 'mitico', elemental: 'elemental', elementais: 'elemental',
  harpia: 'harpia', harpias: 'harpia', humanoide: 'humanoide_npc', humanoides: 'humanoide_npc',
  npc: 'humanoide_npc', dragão: 'dragao', dragões: 'dragao', demônio: 'demonio', demônios: 'demonio',
};

export function parseEffect(card: Card): Effect {
  const t = card.effect;
  const e: Effect = { mods: [], critChance: 0, critDamage: 0, critGuard: 0, ignore: 0, shatter: 0, stun: false, lifesteal: 0, reflect: 0, currentHpPct: 0, lastDamagePct: 0, perDebuff: 0, selfHpPct: card.selfHpPct ?? 0, cleanse: 0, dispel: false, immune: 0, drain: 0 };
  let m: RegExpMatchArray | null;

  if ((m = find(t, `sofre ${scaled('Poder')} de dano sombrio toda vez`))) e.agony = { base: num(m[1]), per: num(m[2]), turns: turnsIn(t, 3) };
  else if ((m = find(t, `(?:devolve|quando o inimigo atacar, sofre) ${scaled('(?:Poder|Resistência)')}`)) || (m = find(t, `causa ${scaled('Poder')} de contra-ataque`)))
    e.counter = { base: num(m[1]), per: num(m[2]), scale: /Resistência × [\d.]+\) de contra/.test(m[0]) ? 'resistance' : 'power' };
  else if ((m = find(t, `(?:causa|desfere \\d[^\\d]*?|dispara \\d[^\\d]*?|invoca \\d[^\\d]*?) ${scaled('(Poder|Resistência)')}`))) {
    const hits = num(t.match(/(?:desfere|dispara|invoca) (\d)/i)?.[1]) || 1;
    e.damage = { base: num(m[1]), scale: m[2] === 'Poder' ? 'power' : 'resistance', per: num(m[3]), hits };
  }

  // Cura e proteção escalam por Resistência; o texto após o número diz qual é qual.
  for (const x of t.matchAll(/(\d[\d.]*) \+ \(Resistência × (\d+)\)( de HP| de dano de impacto)?/g)) {
    const before = t.slice(0, x.index).toLowerCase();
    if (x[3] === ' de dano de impacto') {
      e.damage = { base: num(x[1]), scale: 'resistance', per: num(x[2]), hits: 1 };
      continue;
    }
    if (x[3] === ' de HP' || /(restaura|cura) $/.test(before)) e.heal = { base: num(x[1]), perRes: num(x[2]), pctMax: 0, turns: /por turno durante/.test(t) ? turnsIn(t, 2) : 1 };
    else e.shield = { base: num(x[1]), per: num(x[2]), turns: /de defesa por \d turnos|dano recebido em perda/.test(t) ? turnsIn(t, 2) : 1, vs: /(dano|bloqueio|defesa) físic|contra ataques físicos\.$/.test(t) && !/mágic/.test(t) ? 'physical' : /(dano|contra ataques) mágic/.test(t) && !/físic/.test(t) && !e.damage && !e.counter ? 'magical' : 'all' };
  }
  if ((m = find(t, `restaura ${N} \\+ (\\d+)% do HP`))) e.heal = { base: num(m[1]), perRes: 0, pctMax: num(m[2]), turns: 1 };
  else if ((m = find(t, `restaura (\\d+)% do HP`))) e.heal = { base: e.heal?.base ?? 0, perRes: e.heal?.perRes ?? 0, pctMax: num(m[1]), turns: 1 };
  else if (!e.heal && (m = find(t, `cura ${N} de HP`))) e.heal = { base: num(m[1]), perRes: 0, pctMax: 0, turns: 1 };

  if (/se o escudo quebrar, cura/.test(t) && e.heal && e.shield) {
    e.shield.breakHeal = e.heal.base;
    e.heal = undefined;
  }
  if (e.heal && (m = t.match(/cura \+(\d+)% a mais se o HP estiver abaixo de (\d+)%/))) e.heal.lowBonus = { pct: num(m[1]), threshold: num(m[2]) };

  if ((m = find(t, `restaura ${N} \\+ (\\d+)% da Mana`))) e.mana = { flat: num(m[1]), pctMax: num(m[2]), turns: 1 };
  else if ((m = find(t, `restaura (\\d+)% da Mana`))) e.mana = { flat: 0, pctMax: num(m[1]), turns: 1 };
  else if ((m = find(t, `(?:restaura|recupera|recuperar) ${N} de Mana( por turno)?`))) e.mana = { flat: num(m[1]), pctMax: 0, turns: m[2] ? turnsIn(t, 3) : 1 };

  if ((m = t.match(/(Queimadura|Sangramento|Envenenamento)[^(]*\((\d+)(?: de dano)?\/turno(?: cada)?(?: por (\d+) turnos?)?/))) {
    e.dot = { kind: m[1] === 'Queimadura' ? 'burn' : m[1] === 'Sangramento' ? 'bleed' : 'poison', perTurn: num(m[2]), turns: num(m[3]) || 3, stacks: num(t.match(/(\d) cargas/)?.[1]) || 1 };
  }

  const names: Record<string, Stat> = { poder: 'power', resistência: 'resistance', sorte: 'luck' };
  const list = '((?:Poder|Resistência|Sorte)(?:(?:, | e )(?:a |o )?(?:Poder|Resistência|Sorte))*)';
  const addMods = (verb: string, stats: string, value: string, unit: string, own: boolean) => {
    const down = /reduz/i.test(verb);
    for (const s of stats.split(/, | e /).map((x) => x.replace(/^[ao] /i, ''))) e.mods.push({ target: down && !own ? 'foe' : 'self', stat: names[s.toLowerCase()], value: (down ? -1 : 1) * num(value), flat: unit !== '%', turns: turnsIn(t, 2) });
  };
  for (const x of t.matchAll(new RegExp(`(aumenta|reduz)r?( sua própria| seu| sua)?(?: o| a)? ${list}(?: efetiv[oa])?(?: e precisão)?(?: \\([^)]*\\))?(?: do (?:alvo|inimigo|atacante))? em \\+?(\\d+)(%| pontos)`, 'gi')))
    addMods(x[1], x[3], x[4], x[5], !!x[2] && /aumenta|sua|seu/i.test(x[2] + x[1]));
  for (const x of t.matchAll(/(concede|e) \+(\d+)(%| pontos)(?: de)? (Poder|Resistência|Sorte)/gi)) addMods('concede', x[4], x[2], x[3], true);

  if ((m = t.match(/ataques causam \+(\d+)% de dano e suas curas restauram \+(\d+)%/))) {
    e.mods.push({ target: 'self', stat: 'damage', value: num(m[1]), flat: true, turns: turnsIn(t, 3) }, { target: 'self', stat: 'healing', value: num(m[2]), flat: true, turns: turnsIn(t, 3) });
  }
  if ((m = t.match(/\+(\d+)% o custo de Mana das cartas do inimigo/))) e.mods.push({ target: 'foe', stat: 'cost', value: num(m[1]), flat: true, turns: turnsIn(t, 2) });
  if ((m = t.match(/reduz qualquer cura recebida pelo inimigo em (\d+)%/))) e.mods.push({ target: 'foe', stat: 'healing', value: -num(m[1]), flat: true, turns: turnsIn(t, 3) });

  if (/de usar cartas de Cura ou Escudo/.test(t)) e.mods.push({ target: 'foe', stat: 'sealed', value: -1, flat: true, turns: turnsIn(t, 2) });
  if ((m = t.match(/perde (\d+)% de ataque/))) e.mods.push({ target: 'foe', stat: 'damage', value: -num(m[1]), flat: true, turns: 1 });
  if ((m = t.match(/dano do próximo ataque inimigo em (\d+)%/))) e.mods.push({ target: 'foe', stat: 'damage', value: -num(m[1]), flat: true, turns: 1 });

  if ((m = t.match(/\+(\d+)% de (?:chance de )?crítico/))) e.critChance = num(m[1]);
  if ((m = t.match(/chance de crítico em \+(\d+)% por/))) e.mods.push({ target: 'self', stat: 'crit', value: num(m[1]), flat: true, turns: turnsIn(t, 3) });
  if ((m = t.match(/\+(\d+)% de dano crítico/))) e.critDamage = num(m[1]);
  if ((m = t.match(/dano crítico (?:recebido|sofrido) em \+(\d+)%/))) e.critGuard = num(m[1]);
  if ((m = t.match(/ignora (\d+)%/i))) e.ignore = num(m[1]);
  else if (/ignora defesas|dano mágico absoluto/i.test(t)) e.ignore = 100;
  if ((m = t.match(/destrói até (\d[\d.]*)/))) e.shatter = num(m[1]);
  e.stun = /de atordoar/.test(t);
  if ((m = t.match(/(?:cura|restaura) (\d+)% do dano/))) e.lifesteal = num(m[1]);
  if ((m = t.match(/(?:reflete|devolve) (\d+)%/))) e.reflect = num(m[1]);
  if ((m = t.match(/\+(\d+)% de dano se o (?:alvo|usuário) (.+)/))) {
    const c = m[2];
    const when = /abaixo/.test(c) ? (/usuário estiver/.test(m[0]) ? 'selfLow' : 'foeLow') : /sangrando/.test(c) ? 'foeBleeding' : /envenenado/.test(c) ? 'foePoisoned' : /barreira/.test(c) ? 'noShield' : 'selfBuffed';
    e.bonus = { pct: num(m[1]), when, threshold: num(c.match(/(\d+)%/)?.[1]) };
  } else if ((m = t.match(/se o alvo estiver abaixo de (\d+)% de HP, causa \+(\d+)%/))) e.bonus = { pct: num(m[2]), when: 'foeLow', threshold: num(m[1]) };
  /** Bônus contra espécie (Opção 2, Fase 3 — GDD 0.6.22): "+25% de dano
   * contra Mortos-Vivos e Demônios" — o nome da espécie vem em PT (o parser
   * lê o texto canônico de cards.json) e vira o slug estável de
   * `Monster.species`; "Chefes" casa com o chefe (`foe.boss`), não com
   * espécie. Alvos por elemento ("contra Fogo") NÃO são espécie e o parser
   * os ignora — o elemento já é coberto pela vantagem elemental. */
  if (!e.bonus && (m = t.match(/\+(\d+)% de dano contra ([^.]+)/i))) {
    const species: string[] = [];
    let boss = false;
    for (const raw of m[2].split(/,| e /)) {
      const name = raw.trim().toLowerCase();
      if (name === 'chefe' || name === 'chefes') { boss = true; continue; }
      const slug = SPECIES_BY_NAME[name];
      if (slug && !species.includes(slug)) species.push(slug);
    }
    if (species.length || boss) e.bonus = { pct: num(m[1]), when: 'foeSpecies', threshold: 0, species, boss };
  }
  if ((m = t.match(/mais (\d+)% do HP atual do alvo/))) e.currentHpPct = num(m[1]);
  if ((m = t.match(/mais (\d+)% do dano sofrido/))) e.lastDamagePct = num(m[1]);
  if ((m = t.match(/mais (\d+) de dano bônus para cada debuff/))) e.perDebuff = num(m[1]);
  if ((m = t.match(/(\d+)% \+ \(Sorte × ([\d,]+)%\) de (?:esquiva|anular)/))) e.dodge = { base: num(m[1]), perLuck: num(m[2]) };
  else if ((m = t.match(/\+(\d+)% de esquiva/))) e.dodge = { base: num(m[1]), perLuck: 0 };
  if (/remove todos os efeitos negativos|purifica debuffs/i.test(t)) e.cleanse = 99;
  else if (/(remove|purifica) (\d|qualquer)[^.]*(negativo|maldição)/i.test(t)) e.cleanse = 1;
  e.dispel = /remove \d buff/.test(t);
  if (/imunidade a/.test(t)) e.immune = turnsIn(t, 2);
  if ((m = t.match(/drena (?:até )?(\d+) de Mana/i))) e.drain = num(m[1]);
  /** Sacrifício de HP (cartas de monstro, GDD 0.6.41): o campo estruturado
   * `selfHpPct` da carta vence; o texto canônico ("Perde 8% do HP atual")
   * é a reserva, no mesmo espírito do resto do parser. */
  if (!e.selfHpPct && (m = t.match(/(?:perde|sacrifica) (\d+)% do HP atual/i))) e.selfHpPct = num(m[1]);
  return e;
}
