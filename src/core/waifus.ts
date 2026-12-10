// Companheiras (Opção 2, Fase 1 — GDD 0.6.20; renomeadas na 0.6.32): as 6
// Waifus do catálogo como companheiras de luta, não como cartas. A Waifu
// ativa dá uma passiva permanente e intervém sozinha a cada `interval`
// turnos (ritmo novo, 0.6.32 — antes era 1x por luta, no turno 8 ou com
// HP < 30%; a Elowen mantém a porta de HP < 30% no turno do intervalo).
// A afinidade (1–5) é derivada dos PONTOS de afinidade (0.6.32, decisão do
// Pablo, 10/12/2026 — antes era +1 estrela por vitória, 4 vitórias davam
// 5 estrelas; agora é bem mais demorado: +10 pontos por vitória manual,
// 10.000 para o máximo) e escala os valores da intervenção. Os presentes
// (futuro, a criar pelo Pablo) darão pontos diretos nesse mesmo contador.
// Todos os valores são [PROV] — calibrar por simulação depois; nenhum deles
// muda curvas de HP/Mana, deck, cartas, ouro/XP ou trabalho. Os IDs seguem o
// padrão da Fase 4 (slug do nome canônico em PT) e os textos vivem em
// `data.waifu.*` (i18n).
import type { Character, GameClass } from './types';
import type { Mod } from './effects';
import { RANKS } from './guild';
import { t } from './i18n';

export type WaifuId = 'mina' | 'fenra' | 'kassia' | 'elara' | 'elowen' | 'brenna';
export type WaifuRole = 'serena' | 'brava' | 'equilibrada';

export interface Waifu {
  id: WaifuId;
  role: WaifuRole;
  /** Classe da Waifu (0.6.25, regra do Pablo: só monstros e chefes têm
   * elemento — personagens e Waifus têm classe, não elemento). */
  gameClass: GameClass;
  /** Elemento legado dos dados da Fase 1 — NÃO é exibido em nenhum lugar
   * da UI da companheira e não é usado no cálculo (o dano da intervenção
   * é uma tabela por ID em `combat.ts`). Mantido para não quebrar dados
   * e testes antigos. */
  element: string;
  city: string;
  /** Ritmo da intervenção (0.6.32, decisão do Pablo): a Waifu intervém a
   * cada `interval` turnos — primeira no turno do intervalo (Mina já no 3,
   * Kassia no 8), depois nos múltiplos. Quanto mais forte o efeito, maior
   * o intervalo: Mina 3, Brenna 4, Fenra 6, Elowen 6, Elara 7, Kassia 8.
   * `lowHp` (só a Elowen) exige HP < 30% do máx no turno do intervalo —
   * sem isso ela não age e espera o próximo intervalo. A afinidade escala
   * só os valores, nunca o intervalo. */
  interval: number;
  lowHp?: boolean;
}

/** Renomeação da 0.6.32: os IDs antigos (0.6.20–0.6.29) viram os novos no
 * carregamento do save (`save.ts`), para a companheira ativa e a afinidade
 * de quem já jogava não se perderem na troca de nome. */
export const WAIFU_ID_MAP: Record<string, WaifuId> = {
  elena: 'mina',
  ignis_lia: 'fenra',
  sylphie: 'kassia',
  morgana: 'elara',
  freya: 'elowen',
  kaelen: 'brenna',
};

/** Ordem de exibição = ordem de desbloqueio: Mina e Elowen (Rank F),
 * Fenra (Rank D), Kassia (Nv 36, Kaelis), Elara e Brenna (Nv 71 + Rank A, Zarik). */
export const WAIFUS: Waifu[] = [
  { id: 'mina', role: 'brava', gameClass: 'renegade', element: 'luz', city: 'Verena', interval: 3 },
  { id: 'elowen', role: 'serena', gameClass: 'blessed', element: 'agua', city: 'Kaelis', interval: 6, lowHp: true },
  { id: 'fenra', role: 'brava', gameClass: 'physical', element: 'fogo', city: 'Verena', interval: 6 },
  { id: 'kassia', role: 'equilibrada', gameClass: 'renegade', element: 'vento', city: 'Kaelis', interval: 8 },
  { id: 'elara', role: 'serena', gameClass: 'magical', element: 'escuridao', city: 'Zarik', interval: 7 },
  { id: 'brenna', role: 'brava', gameClass: 'physical', element: 'terra', city: 'Zarik', interval: 4 },
];

export const WAIFU_BY_ID: Record<WaifuId, Waifu> = Object.fromEntries(
  WAIFUS.map((w) => [w.id, w]),
) as Record<WaifuId, Waifu>;

export const WAIFU_IDS: WaifuId[] = WAIFUS.map((w) => w.id);

export const MAX_AFFINITY = 5;

/** Afinidade por pontos (0.6.32, decisão do Pablo, 10/12/2026): +10 pontos
 * por vitória manual com a Waifu equipada (a luta contínua não dá pontos);
 * as estrelas são os patamares acumulados por Waifu — 2 estrelas 500 pontos
 * (50 vitórias), 3 estrelas 2.000 (200), 4 estrelas 5.000 (500), 5 estrelas
 * 10.000 (1.000 vitórias). Os presentes futuros darão pontos diretos aqui. */
export const AFFINITY_POINTS_PER_WIN = 10;
export const AFFINITY_MAX_POINTS = 10000;
/** Pontos acumulados para cada estrela (índice = estrela − 1). */
export const AFFINITY_THRESHOLDS = [0, 500, 2000, 5000, 10000];

/** Pontos de afinidade atuais da Waifu (0–10.000, padrão 0). */
export function affinityPointsOf(c: Character, id: string): number {
  const raw = c.waifuAffinityPoints?.[id];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.min(AFFINITY_MAX_POINTS, Math.max(0, Math.floor(raw)));
}

/** Afinidade atual da Waifu (1–5, derivada dos pontos pelos patamares). */
export function affinityOf(c: Character, id: string): number {
  const points = affinityPointsOf(c, id);
  let star = 1;
  for (let i = 1; i < AFFINITY_THRESHOLDS.length; i++) {
    if (points >= AFFINITY_THRESHOLDS[i]) star = i + 1;
  }
  return star;
}

/** Progresso até a próxima estrela ({ points, nextAt, nextStar }) ou
 * `null` na 5ª estrela (afinidade máxima, 10.000 pontos). */
export function affinityProgress(c: Character, id: string): { points: number; nextAt: number; nextStar: number } | null {
  const points = affinityPointsOf(c, id);
  const star = affinityOf(c, id);
  if (star >= MAX_AFFINITY) return null;
  return { points, nextAt: AFFINITY_THRESHOLDS[star], nextStar: star + 1 };
}

/** Escala da intervenção pela afinidade [PROV]: ×(1 + 0,05 × (afinidade − 1)). */
export function affinityScale(affinity: number): number {
  return 1 + 0.05 * (affinity - 1);
}

/** Desbloqueio (rank + nível): Mina e Elowen ao se registrar na Guilda
 * (Rank F) — decisão do Pablo (10/12/2026): o jogador escolhe entre as
 * duas desde o início, o que traz mais tática ao Deck; Fenra no Rank D;
 * Kassia ao chegar a Kaelis (nível 36); Elara e Brenna ao chegar a Zarik
 * (nível 71 + Rank A). */
export function isWaifuUnlocked(c: Character, id: string): boolean {
  switch (id) {
    case 'mina':
    case 'elowen':
      return c.guildRank !== 'Sem registro';
    case 'fenra':
      return RANKS.indexOf(c.guildRank as (typeof RANKS)[number]) >= RANKS.indexOf('D');
    case 'kassia':
      return c.level >= 36;
    case 'elara':
    case 'brenna':
      return c.level >= 71 && RANKS.indexOf(c.guildRank as (typeof RANKS)[number]) >= RANKS.indexOf('A');
    default:
      return false;
  }
}

/** Waifu ativa do herói (undefined = nenhuma escolhida). */
export function activeWaifu(c: Character): Waifu | undefined {
  return c.waifu ? WAIFU_BY_ID[c.waifu as WaifuId] : undefined;
}

/** Mods de longa duração da passiva (mesmo padrão do `npcGuard` em
 * `playerFighter`: turns 999, consumidos devagar pelo loop de turnos).
 * Kassia (+10% dano crítico) não vira mod: é o `critDamageBonus` do Fighter. */
export function waifuPassiveMods(id: string): Mod[] {
  const long = (stat: Mod['stat'], value: number, flat: boolean): Mod => ({
    target: 'self',
    stat,
    value,
    flat,
    turns: 999,
  });
  switch (id) {
    case 'elowen':
      return [long('healing', 10, true)]; // +10% cura
    case 'mina':
      return [long('luck', 5, true)]; // +5 Sorte
    case 'fenra':
    case 'elara':
      return [long('damage', 5, true)]; // +5% dano
    case 'brenna':
      return [long('power', 5, false)]; // +5% Poder
    default:
      return [];
  }
}

/** Escolhe a companheira ativa. Lança erro já traduzido (chave i18n
 * `core.error.waifu_locked` ou `core.error.waifu_unknown` — o handler de
 * clique de `main.ts` exibe `e.message` direto) se a Waifu não existir ou
 * estiver bloqueada. Os pontos de afinidade vivem no mapa
 * `waifuAffinityPoints` e sobrevivem à troca (padrão 0, sem escrita aqui). */
export function selectWaifu(c: Character, id: string): Character {
  if (!WAIFU_BY_ID[id as WaifuId]) throw new Error(t('core.error.waifu_unknown'));
  if (!isWaifuUnlocked(c, id)) throw new Error(t('core.error.waifu_locked'));
  return { ...c, waifu: id };
}

/** Remove a companheira ativa (0.6.25, pedido do Pablo antes do merge).
 * Zera `c.waifu` e mantém o mapa `waifuAffinityPoints` intacto — os pontos
 * de afinidade de cada Waifu sobrevivem à remoção e voltam quando ela for
 * escolhida de novo. Idempotente: sem companheira, devolve o personagem
 * sem mudar nada. */
export function clearWaifu(c: Character): Character {
  if (!c.waifu) return c;
  return { ...c, waifu: undefined };
}
