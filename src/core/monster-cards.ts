/** Cartas de monstros (GDD 0.6.41, design aprovado pelo Pablo em
 * 11/12/2026): pool ponderado de 60 cartas próprias por espécie — o monstro
 * não tem classe, tem espécie + elemento. Divisão: piso de 4 cartas por
 * espécie (48) + 12 extras por faixa de quantidade de monstros (fera 7;
 * mítico/dragão/constructo 6; morto-vivo/harpia/demônio 5; espécies de um
 * monstro 4), 36 de ataque e 24 de suporte, sem cartas genéricas.
 *
 * Acesso: o monstro usa as cartas da sua espécie com `level` (gate) ≤ nível
 * dele, com o teto de Mana de sempre (`mana ≤ 40 + 7×Nv`) como trava de
 * segurança. Sem exceção para chefe: o Minotauro (Nv 35) alcança exatamente
 * 1 carta de ataque mítica — a assinatura dele. A carta não tem elemento
 * próprio: herda o elemento do monstro que a joga (decisão do Pablo).
 *
 * O arquivo é separado de `cards.json` para a carta de monstro nunca vazar
 * para o deck do herói (`getCardsForClass`/presets só leem `ALL_CARDS`).
 * Nome/efeito exibidos via `data.monster_card.<id>.name/.effect`; o texto
 * canônico em PT do JSON é o que o parser (`effects.ts`) lê. */
import type { Card } from './types';
import type { Monster } from './monsters';
import { parseEffect } from './effects';
import monsterCards from '../data/monster-cards.json';

export interface MonsterCard extends Card { species: string; }

export const MONSTER_CARDS = monsterCards as MonsterCard[];
export const MONSTER_CARD_BY_ID = new Map(MONSTER_CARDS.map((c) => [c.id, c]));
export const isMonsterCard = (card: Card): card is MonsterCard => card.class === 'monster';

/** Cartas da espécie que o monstro acessa (gate ≤ nível + teto de Mana),
 * ordenadas pelo gate — a ordem é a escada do kit (degraus do §7 do design). */
export function accessibleMonsterCards(monster: Monster): MonsterCard[] {
  if (!monster.species) return [];
  return MONSTER_CARDS
    .filter((c) => c.species === monster.species && c.level <= monster.level && c.mana <= 40 + monster.level * 7)
    .sort((a, b) => a.level - b.level || a.number - b.number);
}

/** Próximo degrau bloqueado da espécie (o menor gate acima do nível do
 * monstro), para o reconhecimento mostrar o que ainda vem. Sem espécie ou
 * com o kit inteiro acessível, devolve lista vazia. */
export function nextLockedMonsterCards(monster: Monster): MonsterCard[] {
  if (!monster.species) return [];
  const locked = MONSTER_CARDS.filter((c) => c.species === monster.species && c.level > monster.level);
  if (!locked.length) return [];
  const gate = Math.min(...locked.map((c) => c.level));
  return locked.filter((c) => c.level === gate).sort((a, b) => a.number - b.number);
}

/** Pesos das cópias por degrau (deck de 20: 14 vagas de ataque, 6 de
 * suporte). A carta mais forte (maior gate) aparece mais; a básica vira
 * filler tardio. Para quantidades fora da tabela (expansões futuras), o
 * peso cresce linearmente com o degrau. */
const ATTACK_WEIGHTS: Record<number, number[]> = {
  1: [14], 2: [6, 8], 3: [3, 5, 6], 4: [2, 3, 4, 5], 5: [1, 2, 3, 4, 4],
};
const SUPPORT_WEIGHTS: Record<number, number[]> = { 1: [6], 2: [3, 3] };

/** Distribui `slots` vagas entre as cartas na proporção dos pesos (maior
 * resto), com no mínimo 1 cópia por carta quando há vaga para todas. */
function copiesFor(cards: MonsterCard[], slots: number, table: Record<number, number[]>): Card[] {
  if (!cards.length || slots <= 0) return [];
  const weights = table[cards.length] ?? cards.map((_, i) => i + 1);
  const total = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (slots * w) / total);
  const copies = raw.map((r) => Math.floor(r));
  let left = slots - copies.reduce((a, b) => a + b, 0);
  const byRest = raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).sort((a, b) => b.rest - a.rest || b.i - a.i);
  for (const { i } of byRest) {
    if (left <= 0) break;
    copies[i]++;
    left--;
  }
  if (slots >= cards.length) {
    // Mínimo de 1 cópia: tira da carta com mais cópias (nunca abaixo de 1).
    for (let i = 0; i < copies.length; i++) {
      if (copies[i] > 0) continue;
      const donor = copies.indexOf(Math.max(...copies));
      if (copies[donor] <= 1) break;
      copies[donor]--;
      copies[i] = 1;
    }
  }
  return cards.flatMap((card, i) => Array.from({ length: copies[i] }, () => card));
}

/** Deck do monstro com espécie: composição fixa ponderada (o mesmo monstro
 * tem sempre o mesmo deck; só a ordem do sorteio muda), 2/3 ataque e 1/3
 * suporte — no deck padrão de 20, 14/6. Se um dos grupos estiver vazio, as
 * vagas vão todas para o outro. Sem espécie (examinadores humanos e
 * duelistas, que lutam como aventureiros), devolve `undefined` e o chamador
 * usa o deck de classe de sempre. */
export function monsterSpeciesDeck(monster: Monster, deckSize: number): Card[] | undefined {
  const accessible = accessibleMonsterCards(monster);
  if (!accessible.length) return undefined;
  const attacks = accessible.filter((c) => parseEffect(c).damage);
  const supports = accessible.filter((c) => !parseEffect(c).damage);
  let supportSlots = Math.floor(deckSize / 3);
  if (!supports.length) supportSlots = 0;
  if (!attacks.length) supportSlots = deckSize;
  return [
    ...copiesFor(attacks, deckSize - supportSlots, ATTACK_WEIGHTS),
    ...copiesFor(supports, supportSlots, SUPPORT_WEIGHTS),
  ];
}
