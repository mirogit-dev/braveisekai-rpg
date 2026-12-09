// Companheiras (Opção 2, Fase 1 — GDD 0.6.20): as 6 Waifus do catálogo como
// companheiras de luta, não como cartas. A Waifu ativa dá uma passiva
// permanente e intervém sozinha 1x por luta (HP < 30% ou turno 8). A afinidade
// (1–5) escala os valores da intervenção. Todos os valores são [PROV] —
// calibrar por simulação depois; nenhum deles muda curvas de HP/Mana, deck,
// cartas, ouro/XP ou trabalho. Os IDs seguem o padrão da Fase 4 (slug do
// nome canônico em PT) e os textos vivem em `data.waifu.*` (i18n).
import type { Character, GameClass } from './types';
import type { Mod } from './effects';
import { RANKS } from './guild';
import { t } from './i18n';

export type WaifuId = 'elena' | 'sylphie' | 'ignis_lia' | 'morgana' | 'freya' | 'kaelen';
export type WaifuRole = 'serena' | 'brava' | 'equilibrada';
export type WaifuTrigger = 'lowHp' | 'turn8';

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
  /** Gatilho da intervenção: 'lowHp' = HP < 30% do máx; 'turn8' = turno 8. */
  trigger: WaifuTrigger;
}

export const WAIFUS: Waifu[] = [
  { id: 'elena', role: 'serena', gameClass: 'blessed', element: 'luz', city: 'Verena', trigger: 'lowHp' },
  { id: 'sylphie', role: 'serena', gameClass: 'magical', element: 'vento', city: 'Kaelis', trigger: 'lowHp' },
  { id: 'ignis_lia', role: 'brava', gameClass: 'magical', element: 'fogo', city: 'Verena', trigger: 'turn8' },
  { id: 'morgana', role: 'brava', gameClass: 'renegade', element: 'escuridao', city: 'Zarik', trigger: 'turn8' },
  { id: 'freya', role: 'equilibrada', gameClass: 'blessed', element: 'agua', city: 'Kaelis', trigger: 'turn8' },
  { id: 'kaelen', role: 'equilibrada', gameClass: 'physical', element: 'terra', city: 'Zarik', trigger: 'turn8' },
];

export const WAIFU_BY_ID: Record<WaifuId, Waifu> = Object.fromEntries(
  WAIFUS.map((w) => [w.id, w]),
) as Record<WaifuId, Waifu>;

export const WAIFU_IDS: WaifuId[] = WAIFUS.map((w) => w.id);

export const MAX_AFFINITY = 5;

/** Afinidade atual da Waifu (1–5, padrão 1 ao desbloquear). */
export function affinityOf(c: Character, id: string): number {
  const raw = c.waifuAffinity?.[id];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.min(MAX_AFFINITY, Math.max(1, Math.floor(raw)));
}

/** Escala da intervenção pela afinidade [PROV]: ×(1 + 0,05 × (afinidade − 1)). */
export function affinityScale(affinity: number): number {
  return 1 + 0.05 * (affinity - 1);
}

/** Desbloqueio (rank + nível): Elena ao se registrar na Guilda (Rank F);
 * Ignis-Lia no Rank D; Sylphie e Freya ao chegar a Kaelis (nível 36);
 * Morgana e Kaelen ao chegar a Zarik (nível 71 + Rank A). */
export function isWaifuUnlocked(c: Character, id: string): boolean {
  switch (id) {
    case 'elena':
      return c.guildRank !== 'Sem registro';
    case 'ignis_lia':
      return RANKS.indexOf(c.guildRank as (typeof RANKS)[number]) >= RANKS.indexOf('D');
    case 'sylphie':
    case 'freya':
      return c.level >= 36;
    case 'morgana':
    case 'kaelen':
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
 * Morgana (+10% dano crítico) não vira mod: é o `critDamageBonus` do Fighter. */
export function waifuPassiveMods(id: string): Mod[] {
  const long = (stat: Mod['stat'], value: number, flat: boolean): Mod => ({
    target: 'self',
    stat,
    value,
    flat,
    turns: 999,
  });
  switch (id) {
    case 'elena':
      return [long('healing', 10, true)]; // +10% cura
    case 'sylphie':
      return [long('luck', 5, true)]; // +5 Sorte
    case 'ignis_lia':
      return [long('damage', 5, true)]; // +5% dano
    case 'freya':
      return [long('resistance', 5, false)]; // +5% Resistência
    case 'kaelen':
      return [long('power', 5, false)]; // +5% Poder
    default:
      return [];
  }
}

/** Escolhe a companheira ativa. Lança erro já traduzido (chave i18n
 * `core.error.waifu_locked` ou `core.error.waifu_unknown` — o handler de
 * clique de `main.ts` exibe `e.message` direto) se a Waifu não existir ou
 * estiver bloqueada. A afinidade vive no mapa `waifuAffinity` e sobrevive
 * à troca. */
export function selectWaifu(c: Character, id: string): Character {
  if (!WAIFU_BY_ID[id as WaifuId]) throw new Error(t('core.error.waifu_unknown'));
  if (!isWaifuUnlocked(c, id)) throw new Error(t('core.error.waifu_locked'));
  return {
    ...c,
    waifu: id,
    waifuAffinity: { ...c.waifuAffinity, [id]: affinityOf(c, id) },
  };
}

/** Remove a companheira ativa (0.6.25, pedido do Pablo antes do merge).
 * Zera `c.waifu` e mantém o mapa `waifuAffinity` intacto — a afinidade de
 * cada Waifu sobrevive à remoção e volta quando ela for escolhida de novo.
 * Idempotente: sem companheira, devolve o personagem sem mudar nada. */
export function clearWaifu(c: Character): Character {
  if (!c.waifu) return c;
  return { ...c, waifu: undefined };
}
