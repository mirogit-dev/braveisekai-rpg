/** Regiões, monstros e drops conforme GDD 0.2. Atributos numéricos são provisórios (o GDD não os define). */
import type { City } from './types';
import { t } from './i18n';
import { slug } from './rules';
/** O ID estável do monstro é o slug do nome canônico em PT (Fase 4, lote 1).
 * `name` fica como nome canônico em PT (fonte do ID e das artes); a exibição
 * usa `monsterName(id)` e nenhuma busca usa mais o nome. */
export interface Monster { id: string; name: string; level: number; drop: string; boss?: boolean; npc?: boolean; duel?: boolean; classes?: string[]; species?: string; element?: string; }
/** Espécie e elemento (Opção 2, Fase 0, GDD 0.6.19): IDs estáveis (slug do
 * nome canônico em PT), exibidos via `data.species.*` / `data.element.*`.
 * Só dados + exibição na tela de Caçar — nenhum comportamento de combate
 * muda nesta fase. Examinadores e duelistas não têm espécie/elemento. */
export interface Region { id: string; name: string; city: City; min: number; max: number; classes: string[]; monsters: Monster[]; }
/** `drop` é o ID do item (slug do nome); o nome exibido vem de `data.item.<id>`. */
const m = (name: string, level: number, drop: string, extra: Partial<Monster> = {}): Monster => ({ id: slug(name), name, level, drop: slug(drop), ...extra });

export const REGIONS: Region[] = [
  { id: 'submap_01_emerald_fields', name: 'Campos Esmeralda', city: 'Verena', min: 1, max: 10, classes: ['basic'], monsters: [m('Slime Azul', 1, 'Gel de Slime', { species: 'slime', element: 'agua' }), m('Coelho Chifrudo', 4, 'Couro Leve', { species: 'fera', element: 'neutro' }), m('Lobo Cinzento', 8, 'Presa de Lobo', { species: 'fera', element: 'vento' })] },
  { id: 'submap_02_whisper_woods', name: 'Bosque das Sombras', city: 'Verena', min: 11, max: 22, classes: ['basic', 'physical', 'renegade'], monsters: [m('Goblin Batedor', 12, 'Adaga Enferrujada', { species: 'goblin', element: 'escuridao' }), m('Javali Blindado', 17, 'Presa de Javali', { species: 'fera', element: 'terra' }), m('Treant Jovem', 21, 'Casca Viva', { species: 'planta', element: 'terra' })] },
  { id: 'submap_03_ancient_ruins', name: 'Ruínas do Antigo Altar', city: 'Verena', min: 23, max: 35, classes: ['basic', 'physical'], monsters: [m('Esqueleto Guardião', 25, 'Osso Antigo', { species: 'morto_vivo', element: 'escuridao' }), m('Gárgula de Pedra', 30, 'Fragmento Rúnico', { species: 'constructo', element: 'terra' }), m('Minotauro de Pedra', 35, 'Núcleo do Minotauro', { boss: true, species: 'mitico', element: 'terra' })] },
  { id: 'submap_04_frost_pines', name: 'Pinheiros Gélidos', city: 'Kaelis', min: 36, max: 47, classes: ['basic', 'magical'], monsters: [m('Lobo Invernal', 38, 'Pele Invernal', { species: 'fera', element: 'agua' }), m('Elemental de Gelo', 43, 'Cristal de Gelo', { species: 'elemental', element: 'agua' }), m('Yeti das Neves', 47, 'Garra de Yeti', { species: 'mitico', element: 'agua' })] },
  { id: 'submap_05_gale_canyon', name: 'Desfiladeiro do Vento', city: 'Kaelis', min: 48, max: 59, classes: ['basic', 'physical', 'renegade'], monsters: [m('Harpia Tempestuosa', 50, 'Pena de Vento', { species: 'harpia', element: 'vento' }), m('Bandido Renegado', 55, 'Selo de Mercenário', { npc: true, species: 'humanoide_npc', element: 'escuridao' }), m('Grifo Real', 59, 'Pluma de Grifo', { species: 'harpia', element: 'vento' })] },
  { id: 'submap_06_crystal_mines', name: 'Mina Cristalina', city: 'Kaelis', min: 60, max: 70, classes: ['basic', 'magical', 'blessed'], monsters: [m('Golem de Mitril', 62, 'Núcleo de Mitril', { species: 'constructo', element: 'terra' }), m('Wyvern Glacial', 67, 'Escama de Wyvern', { species: 'dragao', element: 'agua' }), m('Hidra Criogênica', 70, 'Coração Glacial', { boss: true, species: 'mitico', element: 'agua' })] },
  { id: 'submap_07_crimson_ashlands', name: 'Planície de Cinzas', city: 'Zarik', min: 71, max: 80, classes: ['basic', 'physical', 'renegade'], monsters: [m('Cão Infernal', 73, 'Cinza Demoníaca', { species: 'fera', element: 'fogo' }), m('Cavaleiro do Abismo', 77, 'Placa Abissal', { species: 'demonio', element: 'escuridao' }), m('Quimera Ígnea', 80, 'Chifre de Quimera', { species: 'mitico', element: 'fogo' })] },
  { id: 'submap_08_drakkar_crater', name: 'Cratera de Drakkar', city: 'Zarik', min: 81, max: 90, classes: ['basic', 'magical', 'physical'], monsters: [m('Salamandra Gigante', 83, 'Escama Ígnea', { species: 'dragao', element: 'fogo' }), m('Golem de Obsidiana', 87, 'Coração de Obsidiana', { species: 'constructo', element: 'terra' }), m('Dragão Vermelho Jovem', 90, 'Garra Dracônica', { species: 'dragao', element: 'fogo' })] },
  { id: 'submap_09_eclipse_citadel', name: 'Cidadela do Eclipse', city: 'Zarik', min: 91, max: 100, classes: ['basic', 'magical', 'physical', 'blessed', 'renegade'], monsters: [m('General Demônio', 93, 'Essência Abissal', { species: 'demonio', element: 'escuridao' }), m('Arquilich Abissal', 97, 'Grimório Sombrio', { species: 'morto_vivo', element: 'escuridao' }), m('Ignis, Dragão Imperador', 100, 'Coroa de Ignis', { boss: true, species: 'dragao', element: 'fogo' })] },
];
export const EXAMINERS: Monster[] = [
  m('Instrutor Novato', 10, '', { npc: true }), m('Javali Blindado Alfa', 22, ''), m('Examinador de Kaelis', 36, '', { npc: true }),
  m('Comandante da Guilda', 65, '', { npc: true }),
];
/** Rivais dos contratos de Duelo & Escolta: NPCs com decks completos de classe. */
const duelist = (name: string, level: number, gameClass: string) => m(name, level, '', { npc: true, duel: true, classes: ['basic', gameClass] });
export const DUELISTS: Monster[] = [duelist('Mercenário Rival', 14, 'physical'), duelist('Líder dos Salteadores', 48, 'renegade'), duelist('Caçadora de Recompensas', 82, 'magical')];
export function findMonsterById(id: string): { monster: Monster; region?: Region } {
  for (const region of REGIONS) {
    const monster = region.monsters.find((x) => x.id === id);
    if (monster) return { monster, region };
  }
  const monster = [...EXAMINERS, ...DUELISTS].find((x) => x.id === id);
  if (!monster) throw Error(t('core.error.opponent_unknown'));
  return { monster };
}
