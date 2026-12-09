// Preparação de batalha (Opção 2, Fase 2 — GDD 0.6.21): postura de batalha,
// reconhecimento do monstro (fraqueza elemental) e presets de deck. Tudo é
// decisão ANTES da luta — o combate continua automático e nenhum destes
// valores muda curvas de HP/Mana, deck, cartas, ouro/XP ou trabalho.
import type { BattlePosture, Character } from './types';
import { CARD_BY_ID } from './rules';
import { t } from './i18n';

export const BATTLE_POSTURES: BattlePosture[] = ['cautious', 'balanced', 'ambitious'];

/** Multiplicadores da postura [PROV] (mesmas 3 do trabalho, PR #23):
 * Cauteloso causa 10% menos dano e recebe 15% menos; Ambicioso causa 15%
 * mais e recebe 15% mais; Equilibrado é neutro. Calibrar por simulação. */
export const BATTLE_POSTURE_MULTS: Record<BattlePosture, { dealt: number; taken: number }> = {
  cautious: { dealt: 0.9, taken: 0.85 },
  balanced: { dealt: 1, taken: 1 },
  ambitious: { dealt: 1.15, taken: 1.15 },
};

export const isBattlePosture = (v: unknown): v is BattlePosture =>
  v === 'cautious' || v === 'balanced' || v === 'ambitious';

/** Postura do herói (padrão Equilibrado quando o save não tem o campo). */
export function battlePostureOf(c: Character): BattlePosture {
  return isBattlePosture(c.battlePosture) ? c.battlePosture : 'balanced';
}

/** Escolhe a postura de batalha (persiste no save). Valor inválido é ignorado. */
export function setBattlePosture(c: Character, posture: unknown): Character {
  if (!isBattlePosture(posture)) return c;
  return { ...c, battlePosture: posture };
}

/** Fraqueza elemental (círculo da Fase 3: Fogo > Vento > Terra > Água > Fogo;
 * Luz ↔ Escuridão). A fraqueza de um elemento é o elemento que o vence;
 * Neutro (e IDs desconhecidos) não tem fraqueza. */
export function elementWeakness(element: string): string | undefined {
  switch (element) {
    case 'fogo':
      return 'agua';
    case 'vento':
      return 'fogo';
    case 'terra':
      return 'vento';
    case 'agua':
      return 'terra';
    case 'luz':
      return 'escuridao';
    case 'escuridao':
      return 'luz';
    default:
      return undefined;
  }
}

/** Multiplicador da vantagem elemental [PROV] (Opção 2, Fase 3 — GDD 0.6.22):
 * ×1,15 quando o elemento da carta vence o do monstro, ×0,85 quando perde.
 * Mais gentil que o ×1,3/×0,75 da proposta manual. Calibrar por simulação. */
export const ELEMENT_ADVANTAGE = { strong: 1.15, weak: 0.85 };

/** Multiplicador de dano da carta contra o alvo pelo elemento: forte quando
 * o elemento da carta é a fraqueza do alvo (`elementWeakness`), fraco quando
 * o do alvo é a fraqueza da carta, 1 nos demais casos (Neutro, mesmo
 * elemento, ou sem elemento). Luz ↔ Escuridão é vantagem mútua: cada um é
 * a fraqueza do outro, então os dois lados contam como "forte". */
export function elementalDamageMul(attackerElement: string | undefined, defenderElement: string | undefined): number {
  const a = attackerElement ?? 'neutro';
  const d = defenderElement ?? 'neutro';
  if (a === 'neutro' || d === 'neutro' || a === d) return 1;
  if (elementWeakness(d) === a) return ELEMENT_ADVANTAGE.strong;
  if (elementWeakness(a) === d) return ELEMENT_ADVANTAGE.weak;
  return 1;
}

export const MAX_DECK_PRESETS = 3;

/** Um deck é válido para preset quando segue as regras do deck: 1–20 cartas,
 * todas existentes e liberadas para o nível do herói, no máximo 5 cópias
 * de cada (mesma validação de `addCardToDeck`, sem depender da UI). */
export function isValidDeckPreset(deck: unknown, level: number): deck is string[] {
  if (!Array.isArray(deck) || deck.length < 1 || deck.length > 20) return false;
  const copies = new Map<string, number>();
  for (const id of deck) {
    const card = typeof id === 'string' ? CARD_BY_ID.get(id) : undefined;
    if (!card || card.level > level) return false;
    const n = (copies.get(id) ?? 0) + 1;
    if (n > 5) return false;
    copies.set(id, n);
  }
  return true;
}

/** Salva o deck atual como preset no espaço `index` (0–2). Lança erro já
 * traduzido (`core.error.preset_invalid`) se o deck atual não for válido
 * ou o espaço não existir — o handler de clique de `main.ts` exibe
 * `e.message` direto. */
export function saveDeckPreset(c: Character, index: number, deck: string[] = c.deck): Character {
  if (!Number.isInteger(index) || index < 0 || index >= MAX_DECK_PRESETS || !isValidDeckPreset(deck, c.level)) {
    throw new Error(t('core.error.preset_invalid'));
  }
  const presets = [...(c.deckPresets ?? [])];
  presets[index] = [...deck];
  return { ...c, deckPresets: presets };
}

/** Carrega o preset do espaço `index` (0–2) como deck atual. Lança erro já
 * traduzido (`core.error.preset_empty` sem preset no espaço,
 * `core.error.preset_invalid` se o preset salvo não passa mais na
 * validação — ex.: carta que subiu de nível). */
export function loadDeckPreset(c: Character, index: number): Character {
  if (!Number.isInteger(index) || index < 0 || index >= MAX_DECK_PRESETS) {
    throw new Error(t('core.error.preset_invalid'));
  }
  const preset = c.deckPresets?.[index];
  if (!preset?.length) throw new Error(t('core.error.preset_empty'));
  if (!isValidDeckPreset(preset, c.level)) throw new Error(t('core.error.preset_invalid'));
  return { ...c, deck: [...preset] };
}
