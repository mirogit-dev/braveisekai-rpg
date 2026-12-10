// Skins das Waifus (GDD 0.6.36, pedido do Pablo — protótipo "Companheiras
// e Skins" aprovado): cada Waifu tem a skin Padrão (o retrato atual do
// jogo) e, por enquanto, só Mina e Elowen têm variações — 3 cada,
// desbloqueadas por missões dadas pelas NPCs delas em Guilda › Pessoas na
// Guilda. Uma skin muda SÓ a imagem da Waifu: passiva, intervenção e
// afinidade não mudam (regra do Pablo). As outras 4 Waifus ficam só com a
// Padrão nesta revisão.
//
// Missões: o texto exibido é literal do protótipo, mas os objetivos
// narrativos (recolher ervas/conchas/flores, entregar presentes, chefes
// nomeados que não existem no jogo) são mapeados para algo contável que já
// existe — vitórias manuais com ela equipada, vitórias numa região, ou
// chefe derrotado com ela. A luta contínua não conta (mesma regra da
// afinidade, decisão D5): só a vitória manual (`guild.hunt`) chama
// `recordSkinProgress`. Os chefes nomeados das missões Difíceis
// ("Espadachim Carmesim", "Guardião de Luz Verde") não existem como
// monstros — o objetivo contável é "derrote um chefe com ela como
// companheira".
import type { Character } from './types';
import { isWaifuUnlocked, WAIFU_IDS, type WaifuId } from './waifus';
import { findMonsterById } from './monsters';
import { t } from './i18n';

export type SkinId = 'padrao' | 'coelha' | 'verao' | 'samurai' | 'natal' | 'cyberpunk';
export type SkinDifficulty = 'easy' | 'medium' | 'hard';
export type SkinMissionKind = 'wins' | 'wins_region' | 'boss';

export interface SkinDef {
  id: SkinId;
  waifuId: WaifuId;
  /** Sufixo do arquivo: 'padrao' usa o retrato atual; as outras usam
   * `IMG_WAIFU_<WAIFU>_SKIN_<SUFIXO>` (ex.: MINA_SKIN_COELHA). */
  artSuffix: string;
  /** Missão que desbloqueia a skin (só a Padrão não tem — já vem). */
  missionId?: string;
}

export interface SkinMissionDef {
  id: string;
  waifuId: WaifuId;
  skinId: SkinId;
  difficulty: SkinDifficulty;
  kind: SkinMissionKind;
  /** Vitórias (ou chefes) necessárias. */
  amount: number;
  /** Região exigida (`wins_region`): vitórias só contam lá. */
  region?: string;
}

/** Skins por Waifu, em ordem de exibição (Padrão primeiro, depois as
 * desbloqueáveis na ordem do protótipo). */
export const SKINS: Record<WaifuId, SkinDef[]> = {
  mina: [
    { id: 'padrao', waifuId: 'mina', artSuffix: '' },
    { id: 'coelha', waifuId: 'mina', artSuffix: 'COELHA', missionId: 'mina_coelha' },
    { id: 'verao', waifuId: 'mina', artSuffix: 'VERAO', missionId: 'mina_verao' },
    { id: 'samurai', waifuId: 'mina', artSuffix: 'SAMURAI', missionId: 'mina_samurai' },
  ],
  elowen: [
    { id: 'padrao', waifuId: 'elowen', artSuffix: '' },
    { id: 'verao', waifuId: 'elowen', artSuffix: 'VERAO', missionId: 'elowen_verao' },
    { id: 'natal', waifuId: 'elowen', artSuffix: 'NATAL', missionId: 'elowen_natal' },
    { id: 'cyberpunk', waifuId: 'elowen', artSuffix: 'CYBERPUNK', missionId: 'elowen_cyberpunk' },
  ],
  fenra: [{ id: 'padrao', waifuId: 'fenra', artSuffix: '' }],
  kassia: [{ id: 'padrao', waifuId: 'kassia', artSuffix: '' }],
  elara: [{ id: 'padrao', waifuId: 'elara', artSuffix: '' }],
  brenna: [{ id: 'padrao', waifuId: 'brenna', artSuffix: '' }],
};

export const skinsOf = (waifuId: string): SkinDef[] => SKINS[waifuId as WaifuId] ?? [{ id: 'padrao', waifuId: waifuId as WaifuId, artSuffix: '' }];
export const skinDef = (waifuId: string, skinId: string): SkinDef | undefined => skinsOf(waifuId).find((s) => s.id === skinId);

/** ID da arte de uma skin (`IMG_WAIFU_MINA`, `IMG_WAIFU_MINA_SKIN_COELHA`...). */
export function skinArtId(waifuId: string, skinId: string): string {
  const def = skinDef(waifuId, skinId);
  const base = `IMG_WAIFU_${waifuId.toUpperCase()}`;
  return def && def.artSuffix ? `${base}_SKIN_${def.artSuffix}` : base;
}

/** Missões das skins (textos em `data.skin_mission.*`, literais do
 * protótipo): Fácil = 3 vitórias manuais com ela equipada; Média = 3
 * vitórias manuais com ela equipada na região da missão; Difícil = 1 chefe
 * derrotado com ela equipada. */
export const SKIN_MISSIONS: SkinMissionDef[] = [
  { id: 'mina_coelha', waifuId: 'mina', skinId: 'coelha', difficulty: 'easy', kind: 'wins', amount: 3 },
  { id: 'mina_verao', waifuId: 'mina', skinId: 'verao', difficulty: 'medium', kind: 'wins_region', amount: 3, region: 'submap_01_emerald_fields' },
  { id: 'mina_samurai', waifuId: 'mina', skinId: 'samurai', difficulty: 'hard', kind: 'boss', amount: 1 },
  { id: 'elowen_verao', waifuId: 'elowen', skinId: 'verao', difficulty: 'easy', kind: 'wins', amount: 3 },
  { id: 'elowen_natal', waifuId: 'elowen', skinId: 'natal', difficulty: 'medium', kind: 'wins_region', amount: 3, region: 'submap_02_whisper_woods' },
  { id: 'elowen_cyberpunk', waifuId: 'elowen', skinId: 'cyberpunk', difficulty: 'hard', kind: 'boss', amount: 1 },
];

export const missionById = (id: string): SkinMissionDef | undefined => SKIN_MISSIONS.find((m) => m.id === id);
export const missionForSkin = (waifuId: string, skinId: string): SkinMissionDef | undefined => SKIN_MISSIONS.find((m) => m.waifuId === waifuId && m.skinId === skinId);
export const missionsOfWaifu = (waifuId: string): SkinMissionDef[] => SKIN_MISSIONS.filter((m) => m.waifuId === waifuId);

/** Skin equipada da Waifu ('padrao' quando nada foi escolhido ou o save
 * não tem o campo — saves antigos migram para a Padrão). */
export function waifuSkinOf(c: Character, waifuId: string): SkinId {
  const raw = c.waifuSkin?.[waifuId];
  return skinDef(waifuId, raw ?? '') ? (raw as SkinId) : 'padrao';
}

/** Arte da skin equipada (a que o card, o chip da arena, a intervenção e
 * o detalhe exibem). */
export const waifuSkinArtId = (c: Character, waifuId: string): string => skinArtId(waifuId, waifuSkinOf(c, waifuId));

/** A Padrão já vem desbloqueada; as outras, só ao concluir a missão. */
export function isSkinUnlocked(c: Character, waifuId: string, skinId: string): boolean {
  if (skinId === 'padrao') return true;
  return c.waifuSkins?.[waifuId]?.includes(skinId) ?? false;
}

/** Equipa uma skin desbloqueada. Lança erro já traduzido (chave i18n
 * `core.error.skin_locked` ou `core.error.skin_unknown` — o handler de
 * clique de `main.ts` exibe `e.message` direto) se a skin não existir ou
 * estiver bloqueada. */
export function equipSkin(c: Character, waifuId: string, skinId: string): Character {
  if (!skinDef(waifuId, skinId)) throw new Error(t('core.error.skin_unknown'));
  if (!isSkinUnlocked(c, waifuId, skinId)) throw new Error(t('core.error.skin_locked'));
  if (waifuSkinOf(c, waifuId) === skinId) return c;
  return { ...c, waifuSkin: { ...c.waifuSkin, [waifuId]: skinId } };
}

/** Progresso da missão aceita (0 quando não aceita). */
export function skinMissionProgress(c: Character, missionId: string): number {
  const raw = c.waifuMissions?.[missionId];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  const m = missionById(missionId);
  return Math.min(m?.amount ?? 0, Math.max(0, Math.floor(raw)));
}

/** A missão está aceita (no mapa, mesmo com progresso 0). */
export const isSkinMissionAccepted = (c: Character, missionId: string): boolean => typeof c.waifuMissions?.[missionId] === 'number';

/** Aceita a missão da skin: a Waifu precisa estar desbloqueada, a missão
 * não pode já estar aceita nem a skin já desbloqueada. */
export function acceptSkinMission(c: Character, missionId: string): Character {
  const m = missionById(missionId);
  if (!m) throw new Error(t('core.error.skin_unknown'));
  if (!isWaifuUnlocked(c, m.waifuId)) throw new Error(t('core.error.skin_mission_locked'));
  if (isSkinUnlocked(c, m.waifuId, m.skinId)) throw new Error(t('core.error.skin_mission_accepted'));
  if (isSkinMissionAccepted(c, missionId)) throw new Error(t('core.error.skin_mission_accepted'));
  return { ...c, waifuMissions: { ...c.waifuMissions, [missionId]: 0 } };
}

/** Conclui a missão com o objetivo cumprido: desbloqueia a skin e tira a
 * missão do mapa (a skin desbloqueada é o registro da conclusão). */
export function completeSkinMission(c: Character, missionId: string): Character {
  const m = missionById(missionId);
  if (!m) throw new Error(t('core.error.skin_unknown'));
  if (!isSkinMissionAccepted(c, missionId)) throw new Error(t('core.error.skin_mission_accepted'));
  if (skinMissionProgress(c, missionId) < m.amount) throw new Error(t('core.error.skin_mission_not_done'));
  const { [missionId]: _done, ...rest } = c.waifuMissions ?? {};
  const unlocked = [...(c.waifuSkins?.[m.waifuId] ?? []), m.skinId];
  return { ...c, waifuMissions: Object.keys(rest).length ? rest : undefined, waifuSkins: { ...c.waifuSkins, [m.waifuId]: unlocked } };
}

/** Progresso das missões aceitas após uma vitória MANUAL (chamado por
 * `guild.hunt` — a luta contínua não passa por aqui, como a afinidade).
 * Só contam vitórias com a Waifu da missão equipada; `wins_region` exige
 * a região da missão; `boss` exige o monstro chefe. */
export function recordSkinProgress(c: Character, monsterId: string, won: boolean): Character {
  if (!won || !c.waifu || !c.waifuMissions) return c;
  const accepted = Object.keys(c.waifuMissions);
  if (!accepted.length) return c;
  let region: string | undefined;
  let boss = false;
  try {
    const found = findMonsterById(monsterId);
    region = found.region?.id;
    boss = !!found.monster.boss;
  } catch { return c; }
  let missions = { ...c.waifuMissions };
  let changed = false;
  for (const id of accepted) {
    const m = missionById(id);
    if (!m || m.waifuId !== c.waifu) continue;
    const cur = missions[id] ?? 0;
    if (cur >= m.amount) continue;
    const counts =
      m.kind === 'wins' || (m.kind === 'wins_region' && region === m.region) || (m.kind === 'boss' && boss);
    if (!counts) continue;
    missions = { ...missions, [id]: Math.min(m.amount, cur + 1) };
    changed = true;
  }
  return changed ? { ...c, waifuMissions: missions } : c;
}

/** Validação do save (`save.ts`): só Waifus conhecidas, só skins do
 * catálogo, só missões conhecidas com progresso dentro do alvo. */
export function validWaifuSkins(v: unknown): Record<string, string[]> | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const out: Record<string, string[]> = {};
  for (const [waifuId, raw] of Object.entries(v as Record<string, unknown>)) {
    if (!(WAIFU_IDS as string[]).includes(waifuId) || !Array.isArray(raw)) continue;
    const kept = raw.filter((s) => typeof s === 'string' && s !== 'padrao' && skinDef(waifuId, s));
    if (kept.length) out[waifuId] = kept as string[];
  }
  return Object.keys(out).length ? out : undefined;
}
export function validWaifuSkin(v: unknown): Record<string, string> | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const out: Record<string, string> = {};
  for (const [waifuId, raw] of Object.entries(v as Record<string, unknown>)) {
    if (!(WAIFU_IDS as string[]).includes(waifuId) || typeof raw !== 'string') continue;
    if (skinDef(waifuId, raw)) out[waifuId] = raw;
  }
  return Object.keys(out).length ? out : undefined;
}
export function validWaifuMissions(v: unknown): Record<string, number> | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const out: Record<string, number> = {};
  for (const [missionId, raw] of Object.entries(v as Record<string, unknown>)) {
    const m = missionById(missionId);
    if (!m || typeof raw !== 'number' || !Number.isFinite(raw)) continue;
    out[missionId] = Math.min(m.amount, Math.max(0, Math.floor(raw)));
  }
  return Object.keys(out).length ? out : undefined;
}
