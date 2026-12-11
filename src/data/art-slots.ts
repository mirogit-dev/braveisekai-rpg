/** Lista de todos os espaços de imagem do jogo. A interface e o LOG_images.txt usam os mesmos IDs. */
import { ALL_CARDS, CITIES, RECIPES, slug } from '../core/rules';
import { itemName } from '../core/data-names';
import { DUELISTS, EXAMINERS, REGIONS } from '../core/monsters';
import { JOBS } from '../core/work';
import { SCROLLS } from '../core/guild';
import { MONSTER_CARDS } from '../core/monster-cards';

export type ArtFormat = 'avatar' | 'class' | 'class-768' | 'portrait-768' | 'monster' | 'card' | 'back' | 'wide' | 'banner' | 'icon' | 'icon-light' | 'emblem';
export interface ArtSlot { id: string; group: string; format: ArtFormat; where: string; }
const up = (s: string) => slug(s).replace(/^_+|_+$/g, '').toUpperCase();

export const monsterId = (id: string) => `IMG_MONSTER_${up(id)}`;
export const cardId = (id: string) => `IMG_CARD_${id.toUpperCase()}`;
/** Arte da carta de monstro (GDD 0.6.41): 60 espaços `IMG_MONSTER_CARD_*`
 * (800x600), gerados em lotes depois da mecânica — até lá, o espaço
 * reservado de sempre (ícone + ID). `ART_READY` só sobe conforme os lotes. */
export const monsterCardId = (id: string) => `IMG_MONSTER_CARD_${id.replace(/^mon_/, '').toUpperCase()}`;
export const itemId = (id: string) => `IMG_ITEM_${up(id)}`;
export const jobId = (id: string) => `IMG_JOB_${up(id)}`;

function all(): ArtSlot[] {
  const list: ArtSlot[] = [];
  const add = (group: string, format: ArtFormat, id: string, where: string) => list.push({ id, group, format, where });
  const g1 = '1. Personagem, cidades e identidade';
  for (const x of ['M01', 'F01', 'N01']) add(g1, 'avatar', `IMG_AVATAR_GALLERY_${x}`, 'Criação, ficha do herói e arena');
  for (const x of ['M02', 'F02', 'N02', 'M03', 'F03', 'N03']) add(g1, 'avatar', `IMG_AVATAR_GALLERY_${x}`, 'Criação, ficha do herói e arena');
  for (const x of ['MAGICAL', 'PHYSICAL', 'BLESSED', 'RENEGADE']) add(g1, 'class-768', `IMG_CLASS_${x}`, 'Escolha de classe');
  // Opção 2, Fase 1 (GDD 0.6.20): retratos das 6 Waifus, 768x1024 (3:4).
  for (const x of ['MINA', 'FENRA', 'KASSIA', 'ELARA', 'ELOWEN', 'BRENNA']) add(g1, 'portrait-768', `IMG_WAIFU_${x}`, 'Ficha do herói: Companheira');
  // Skins das Waifus (GDD 0.6.36): 3 variações da Mina e 3 da Elowen, 768x1024 (3:4).
  for (const x of ['MINA_SKIN_COELHA', 'MINA_SKIN_SAMURAI', 'MINA_SKIN_VERAO', 'ELOWEN_SKIN_CYBERPUNK', 'ELOWEN_SKIN_NATAL', 'ELOWEN_SKIN_VERAO']) add(g1, 'portrait-768', `IMG_WAIFU_${x}`, 'Companheira: skin desbloqueada por missão na Guilda');
  for (const c of CITIES) add(g1, 'wide', `IMG_CITY_${up(c.name)}`, `Tela Cidade e viagens: ${c.name}`);
  add(g1, 'back', 'IMG_CARD_BACK', 'Abertura da luta');
  add(g1, 'emblem', 'IMG_UI_BRAND_EMBLEM', 'Cabeçalho do jogo');
  const g2 = '2. Monstros e oponentes';
  for (const r of REGIONS) for (const m of r.monsters) add(g2, 'monster', monsterId(m.id), `Caçada e arena: ${m.name} (${r.name})`);
  for (const m of [...EXAMINERS, ...DUELISTS]) add(g2, 'monster', monsterId(m.id), `Exame ou duelo da Guilda: ${m.name}`);
  const g3 = '3. Regiões, lugares e telas';
  for (const r of REGIONS) add(g3, 'banner', `IMG_REGION_${r.id.toUpperCase()}`, `Cabeçalho da região na tela Caçar: ${r.name}`);
  for (const c of CITIES) {
    add(g3, 'wide', `IMG_PLACE_TAVERN_${up(c.name)}`, `Cidade: ${c.tavern}`);
    add(g3, 'wide', `IMG_PLACE_INN_${up(c.name)}`, `Cidade: ${c.inn}`);
  }
  add(g3, 'wide', 'IMG_PLACE_MARKET', 'Cidade: Mercado');
  add(g3, 'wide', 'IMG_PLACE_WORKSHOP', 'Cidade: Oficina');
  for (const [x, where] of [['SUMMON', 'Criação de personagem'], ['MEMORIAL', 'Morte por velhice'], ['DECK', 'Tela Deck'], ['INVENTORY', 'Tela Bolsa'], ['HUNT', 'Tela Caçar'], ['WORK', 'Tela Trabalho'], ['GUILD', 'Tela Guilda']]) add(g3, 'banner', `IMG_BANNER_${x}`, where);
  add(g3, 'class', 'IMG_GODDESS_PORTRAIT', 'Criação: Bônus da Deusa');
  add(g3, 'banner', 'IMG_GODDESS_BANNER', 'Carta da Deusa na criação');
  for (const x of ['WEALTH', 'DIVINE_POWER', 'WORKER']) add(g3, 'icon-light', `IMG_BOON_${x}`, 'Criação: escolha da bênção');
  for (const j of Object.keys(JOBS)) add(g3, 'icon-light', jobId(j), `Trabalho: profissão ${j}`);
  for (const x of ['F', 'E', 'D', 'C', 'B', 'A', 'S']) add(g3, 'emblem', `IMG_EMBLEM_RANK_${x}`, `Guilda: placa de Rank ${x}`);
  for (const x of ['VICTORY', 'DEFEAT', 'DRAW', 'FLED']) add(g3, 'wide', `IMG_RESULT_${x}`, 'Resultado da luta');
  const items = new Set([
    ...Object.values(JOBS).flatMap((j) => Object.values(j.items)),
    ...REGIONS.flatMap((r) => r.monsters.map((m) => m.drop)),
    ...RECIPES.map((r) => r.id), ...SCROLLS.map((s) => s.item),
  ]);
  for (const id of items) add('4. Itens', 'icon', itemId(id), `Bolsa, Oficina ou Balcão de Selos: ${itemName(id)}`);
  for (const c of ALL_CARDS) add(`5. Cartas (${{ basic: 'básicas', magical: 'mágicas', physical: 'físicas', blessed: 'abençoadas', renegade: 'renegadas' }[c.class as 'basic']})`, 'card', cardId(c.id), `Carta "${c.name}" (nível ${c.level}). Efeito: ${c.effect}`);
  for (const c of MONSTER_CARDS) add('6. Cartas de monstros', 'card', monsterCardId(c.id), `Carta de monstro "${c.name}" (espécie ${c.species}, gate ${c.level}). Efeito: ${c.effect}`);
  return list;
}
export const artSlots = { all, itemId };
