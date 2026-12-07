/** Catálogo de avatares e desbloqueio por nível (função de troca de avatar).
 *
 * Tabela corrigida por decisão do Pablo (07/12/2026): o nível máximo do jogo
 * é 100 (teto em `addXp`, `src/core/rules.ts`; GDD: "Nível máximo é 100"),
 * por isso as faixas são uniformes de 10 níveis — cada trio novo desbloqueia
 * a cada 10 níveis e o lendário celestial L01 só no nível máximo (100):
 * originais (M01/F01/N01) no Nv. 0; remakes jovens (M02/F02/N02) no Nv. 10;
 * avatares negros (M03/F03/N03) no Nv. 20; ruivos (M04/F04/N04) no Nv. 30;
 * loiros (M05/F05/N05) no Nv. 40; prateados (M06/F06/N06) no Nv. 50;
 * orientais (M07/F07/N07) no Nv. 60; deserto (M08/F08/N08) no Nv. 70;
 * noturnos (M09/F09/N09) no Nv. 80; abençoados (M10/F10/N10) no Nv. 90;
 * lendário (L01) no Nv. 100. A distribuição original previa faixas até o
 * nível 196+, inalcançáveis com o teto de 100.
 *
 * Intenção de design do Pablo: os avatares de tier mais alto são mais belos
 * e mais bem equipados, culminando no trio abençoado radiante (Nv. 90–99) e
 * no lendário celestial L01 no nível máximo.
 *
 * Este módulo é a implementação de troca de avatar já verificada de 9
 * avatares (branch `feature/troca-avatar-niveis`, incorporada aqui),
 * estendida aos 31 — o módulo duplicado criado antes foi removido; há uma
 * só implementação de troca.
 *
 * O ID guardado no save é `avatar_01`..`avatar_31`; a imagem vem de
 * `src/data/art.ts` (ART_READY). A criação de personagem continua oferecendo
 * só os 3 originais — a troca acontece na ficha do herói. */
export interface AvatarOption { id: string; image: string; requiredLevel: number; }

export const AVATARS: AvatarOption[] = [
  { id: 'avatar_01', image: 'IMG_AVATAR_GALLERY_M01', requiredLevel: 0 },
  { id: 'avatar_02', image: 'IMG_AVATAR_GALLERY_F01', requiredLevel: 0 },
  { id: 'avatar_03', image: 'IMG_AVATAR_GALLERY_N01', requiredLevel: 0 },
  { id: 'avatar_04', image: 'IMG_AVATAR_GALLERY_M02', requiredLevel: 10 },
  { id: 'avatar_05', image: 'IMG_AVATAR_GALLERY_F02', requiredLevel: 10 },
  { id: 'avatar_06', image: 'IMG_AVATAR_GALLERY_N02', requiredLevel: 10 },
  { id: 'avatar_07', image: 'IMG_AVATAR_GALLERY_M03', requiredLevel: 20 },
  { id: 'avatar_08', image: 'IMG_AVATAR_GALLERY_F03', requiredLevel: 20 },
  { id: 'avatar_09', image: 'IMG_AVATAR_GALLERY_N03', requiredLevel: 20 },
  { id: 'avatar_10', image: 'IMG_AVATAR_GALLERY_M04', requiredLevel: 30 },
  { id: 'avatar_11', image: 'IMG_AVATAR_GALLERY_F04', requiredLevel: 30 },
  { id: 'avatar_12', image: 'IMG_AVATAR_GALLERY_N04', requiredLevel: 30 },
  { id: 'avatar_13', image: 'IMG_AVATAR_GALLERY_M05', requiredLevel: 40 },
  { id: 'avatar_14', image: 'IMG_AVATAR_GALLERY_F05', requiredLevel: 40 },
  { id: 'avatar_15', image: 'IMG_AVATAR_GALLERY_N05', requiredLevel: 40 },
  { id: 'avatar_16', image: 'IMG_AVATAR_GALLERY_M06', requiredLevel: 50 },
  { id: 'avatar_17', image: 'IMG_AVATAR_GALLERY_F06', requiredLevel: 50 },
  { id: 'avatar_18', image: 'IMG_AVATAR_GALLERY_N06', requiredLevel: 50 },
  { id: 'avatar_19', image: 'IMG_AVATAR_GALLERY_M07', requiredLevel: 60 },
  { id: 'avatar_20', image: 'IMG_AVATAR_GALLERY_F07', requiredLevel: 60 },
  { id: 'avatar_21', image: 'IMG_AVATAR_GALLERY_N07', requiredLevel: 60 },
  { id: 'avatar_22', image: 'IMG_AVATAR_GALLERY_M08', requiredLevel: 70 },
  { id: 'avatar_23', image: 'IMG_AVATAR_GALLERY_F08', requiredLevel: 70 },
  { id: 'avatar_24', image: 'IMG_AVATAR_GALLERY_N08', requiredLevel: 70 },
  { id: 'avatar_25', image: 'IMG_AVATAR_GALLERY_M09', requiredLevel: 80 },
  { id: 'avatar_26', image: 'IMG_AVATAR_GALLERY_F09', requiredLevel: 80 },
  { id: 'avatar_27', image: 'IMG_AVATAR_GALLERY_N09', requiredLevel: 80 },
  { id: 'avatar_28', image: 'IMG_AVATAR_GALLERY_M10', requiredLevel: 90 },
  { id: 'avatar_29', image: 'IMG_AVATAR_GALLERY_F10', requiredLevel: 90 },
  { id: 'avatar_30', image: 'IMG_AVATAR_GALLERY_N10', requiredLevel: 90 },
  { id: 'avatar_31', image: 'IMG_AVATAR_GALLERY_L01', requiredLevel: 100 },
];
/** Avatares da criação de personagem: só os 3 originais, sempre liberados. */
export const CREATION_AVATARS = AVATARS.filter((a) => a.requiredLevel === 0);
/** Resolve o ID guardado no save para a opção; ID desconhecido cai no M01. */
export const avatarOf = (id: string) => AVATARS.find((a) => a.id === id) ?? AVATARS[0];
export const isKnownAvatar = (id: unknown): id is string => typeof id === 'string' && AVATARS.some((a) => a.id === id);
/** Nível necessário para usar o avatar; ID desconhecido vale 0 (cai no M01). */
export const requiredLevel = (avatarId: string) => AVATARS.find((a) => a.id === avatarId)?.requiredLevel ?? 0;
export const isAvatarUnlocked = (avatarId: string, level: number) => level >= requiredLevel(avatarId);
/** Avatares disponíveis para o nível — a lista que a ficha do herói exibe. */
export const unlockedAvatars = (level: number) => AVATARS.filter((a) => level >= a.requiredLevel);
