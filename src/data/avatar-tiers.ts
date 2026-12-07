/**
 * Troca de avatar por nível (pacotes de avatar, Beta 0.7).
 *
 * O nível máximo do jogo é 100 (teto em `addXp`, src/core/rules.ts), por isso
 * a tabela original — que previa faixas até o nível 196+ — foi COMPRIMIDA em
 * faixas uniformes de 10 níveis: cada trio novo desbloqueia a cada 10 níveis
 * e o avatar lendário L01 (avatar_31) só no nível máximo (100).
 */
export interface AvatarTier { minLevel: number; ids: string[]; }

export const AVATAR_TIERS: AvatarTier[] = [
  { minLevel: 0, ids: ['avatar_01', 'avatar_02', 'avatar_03'] },
  { minLevel: 10, ids: ['avatar_04', 'avatar_05', 'avatar_06'] },
  { minLevel: 20, ids: ['avatar_07', 'avatar_08', 'avatar_09'] },
  { minLevel: 30, ids: ['avatar_10', 'avatar_11', 'avatar_12'] },
  { minLevel: 40, ids: ['avatar_13', 'avatar_14', 'avatar_15'] },
  { minLevel: 50, ids: ['avatar_16', 'avatar_17', 'avatar_18'] },
  { minLevel: 60, ids: ['avatar_19', 'avatar_20', 'avatar_21'] },
  { minLevel: 70, ids: ['avatar_22', 'avatar_23', 'avatar_24'] },
  { minLevel: 80, ids: ['avatar_25', 'avatar_26', 'avatar_27'] },
  { minLevel: 90, ids: ['avatar_28', 'avatar_29', 'avatar_30'] },
  { minLevel: 100, ids: ['avatar_31'] },
];

/** Todos os ids de avatar, em ordem de desbloqueio. */
export const ALL_AVATAR_IDS: string[] = AVATAR_TIERS.flatMap((t) => t.ids);

/** Nível mínimo para desbloquear um avatar (0 para os 3 da criação). */
export function requiredLevelForAvatar(id: string): number {
  return AVATAR_TIERS.find((t) => t.ids.includes(id))?.minLevel ?? 0;
}

/** Ids desbloqueados para um nível (tudo cuja faixa já começou). */
export function unlockedAvatarIds(level: number): string[] {
  return AVATAR_TIERS.filter((t) => level >= t.minLevel).flatMap((t) => t.ids);
}

/** Verdadeiro quando o avatar já está desbloqueado para o nível. */
export function isAvatarUnlocked(id: string, level: number): boolean {
  return level >= requiredLevelForAvatar(id);
}
