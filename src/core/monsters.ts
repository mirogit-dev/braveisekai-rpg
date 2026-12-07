/** Regiões, monstros e drops conforme GDD 0.2. Atributos numéricos são provisórios (o GDD não os define). */
import type { City } from './types';
import { t } from './i18n';
import { slug } from './rules';
/** O ID estável do monstro é o slug do nome canônico em PT (Fase 4, lote 1).
 * `name` fica como nome canônico em PT (fonte do ID e das artes); a exibição
 * usa `monsterName(id)` e nenhuma busca usa mais o nome. */
export interface Monster { id: string; name: string; level: number; drop: string; boss?: boolean; npc?: boolean; duel?: boolean; classes?: string[]; }
export interface Region { id: string; name: string; city: City; min: number; max: number; classes: string[]; monsters: Monster[]; }
/** `drop` é o ID do item (slug do nome); o nome exibido vem de `data.item.<id>`. */
const m = (name: string, level: number, drop: string, extra: Partial<Monster> = {}): Monster => ({ id: slug(name), name, level, drop: slug(drop), ...extra });

export const REGIONS: Region[] = [
  { id: 'submap_01_emerald_fields', name: 'Campos Esmeralda', city: 'Verena', min: 1, max: 10, classes: ['basic'], monsters: [m('Slime Azul', 1, 'Gel de Slime'), m('Coelho Chifrudo', 4, 'Couro Leve'), m('Lobo Cinzento', 8, 'Presa de Lobo')] },
  { id: 'submap_02_whisper_woods', name: 'Bosque das Sombras', city: 'Verena', min: 11, max: 22, classes: ['basic', 'physical', 'renegade'], monsters: [m('Goblin Batedor', 12, 'Adaga Enferrujada'), m('Javali Blindado', 17, 'Presa de Javali'), m('Treant Jovem', 21, 'Casca Viva')] },
  { id: 'submap_03_ancient_ruins', name: 'Ruínas do Antigo Altar', city: 'Verena', min: 23, max: 35, classes: ['basic', 'physical'], monsters: [m('Esqueleto Guardião', 25, 'Osso Antigo'), m('Gárgula de Pedra', 30, 'Fragmento Rúnico'), m('Minotauro de Pedra', 35, 'Núcleo do Minotauro', { boss: true })] },
  { id: 'submap_04_frost_pines', name: 'Pinheiros Gélidos', city: 'Kaelis', min: 36, max: 47, classes: ['basic', 'magical'], monsters: [m('Lobo Invernal', 38, 'Pele Invernal'), m('Elemental de Gelo', 43, 'Cristal de Gelo'), m('Yeti das Neves', 47, 'Garra de Yeti')] },
  { id: 'submap_05_gale_canyon', name: 'Desfiladeiro do Vento', city: 'Kaelis', min: 48, max: 59, classes: ['basic', 'physical', 'renegade'], monsters: [m('Harpia Tempestuosa', 50, 'Pena de Vento'), m('Bandido Renegado', 55, 'Selo de Mercenário', { npc: true }), m('Grifo Real', 59, 'Pluma de Grifo')] },
  { id: 'submap_06_crystal_mines', name: 'Mina Cristalina', city: 'Kaelis', min: 60, max: 70, classes: ['basic', 'magical', 'blessed'], monsters: [m('Golem de Mitril', 62, 'Núcleo de Mitril'), m('Wyvern Glacial', 67, 'Escama de Wyvern'), m('Hidra Criogênica', 70, 'Coração Glacial', { boss: true })] },
  { id: 'submap_07_crimson_ashlands', name: 'Planície de Cinzas', city: 'Zarik', min: 71, max: 80, classes: ['basic', 'physical', 'renegade'], monsters: [m('Cão Infernal', 73, 'Cinza Demoníaca'), m('Cavaleiro do Abismo', 77, 'Placa Abissal'), m('Quimera Ígnea', 80, 'Chifre de Quimera')] },
  { id: 'submap_08_drakkar_crater', name: 'Cratera de Drakkar', city: 'Zarik', min: 81, max: 90, classes: ['basic', 'magical', 'physical'], monsters: [m('Salamandra Gigante', 83, 'Escama Ígnea'), m('Golem de Obsidiana', 87, 'Coração de Obsidiana'), m('Dragão Vermelho Jovem', 90, 'Garra Dracônica')] },
  { id: 'submap_09_eclipse_citadel', name: 'Cidadela do Eclipse', city: 'Zarik', min: 91, max: 100, classes: ['basic', 'magical', 'physical', 'blessed', 'renegade'], monsters: [m('General Demônio', 93, 'Essência Abissal'), m('Arquilich Abissal', 97, 'Grimório Sombrio'), m('Ignis, Dragão Imperador', 100, 'Coroa de Ignis', { boss: true })] },
];
export const EXAMINERS: Monster[] = [
  m('Instrutor Novato', 10, '', { npc: true }), m('Javali Blindado Alfa', 22, ''), m('Examinador de Kaelis', 36, '', { npc: true }),
  m('Comandante da Guilda', 65, '', { npc: true }),
];
/** Rivais dos contratos de Duelo & Escolta: NPCs com decks completos de classe. */
const duelist = (name: string, level: number, gameClass: string) => m(name, level, '', { npc: true, duel: true, classes: ['basic', gameClass] });
export const DUELISTS: Monster[] = [duelist('Mercenário Rival', 14, 'physical'), duelist('Líder dos Salteadores', 48, 'renegade'), duelist('Caçadora de Recompensas', 82, 'magical')];
export const ALL_MONSTERS: Monster[] = [...REGIONS.flatMap((r) => r.monsters), ...EXAMINERS, ...DUELISTS];
export function findMonsterById(id: string): { monster: Monster; region?: Region } {
  for (const region of REGIONS) {
    const monster = region.monsters.find((x) => x.id === id);
    if (monster) return { monster, region };
  }
  const monster = [...EXAMINERS, ...DUELISTS].find((x) => x.id === id);
  if (!monster) throw Error(t('core.error.opponent_unknown'));
  return { monster };
}
