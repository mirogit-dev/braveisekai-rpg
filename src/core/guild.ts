/** Guilda dos Aventureiros: registro, mural, contratos rastreados, exames de rank e selos. */
import type { BattlePosture, Character, City, Rank } from './types';
import { addEffect, addGold, addXp, countItem, countStats, notice, removeItem } from './rules';
import { DUELISTS, findMonsterById } from './monsters';
import { promotionBenefit } from './data-names';
import { recordSkinProgress } from './skins';
import { fight, bossCooldownLeft, formatCooldown, type Rng } from './combat';
import { seeded } from './work';
import { t } from './i18n';

export const RANKS: Rank[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
/** Exame por ID de monstro; o benefício exibido vem de `data.promotion.<rank>.benefit`. */
export const PROMOTIONS: Record<string, { level: number; merit: number; exam: string }> = {
  E: { level: 10, merit: 150, exam: 'instrutor_novato' },
  D: { level: 22, merit: 500, exam: 'javali_blindado_alfa' },
  C: { level: 36, merit: 1200, exam: 'examinador_de_kaelis' },
  B: { level: 50, merit: 2800, exam: 'grifo_real' },
  A: { level: 65, merit: 5500, exam: 'comandante_da_guilda' },
  S: { level: 85, merit: 12000, exam: 'dragao_vermelho_jovem' },
};
/** `target` é o ID do monstro (kill) ou do item (deliver); o nome exibido vem de `data.*`.
 * Contratos por espécie/elemento (Opção 2, Fase 4, GDD 0.6.23): `target` é o
 * slug da espécie ou do elemento, e `species`/`element` dizem o que casa em
 * `recordKill` — qualquer monstro da espécie ou do elemento conta. */
export interface Contract { id: string; name: string; city: City; rank: Rank; kind: 'kill' | 'deliver'; target: string; amount: number; gold: number; xp: number; merit: number; seals: number; species?: string; element?: string; }
const k = (id: string, name: string, city: City, rank: Rank, kind: Contract['kind'], target: string, amount: number, gold: number, xp: number, merit: number, seals = 0, extra: Pick<Contract, 'species' | 'element'> = {}): Contract => ({ id, name, city, rank, kind, target, amount, gold, xp, merit, seals, ...extra });
export type Category = 'subjugacao' | 'suprimentos' | 'duelo_escolta' | 'cacada_elite';
export function categoryOf(x: Contract): Category {
  if (x.kind === 'deliver') return 'suprimentos';
  if (x.species || x.element) return 'subjugacao';
  if (DUELISTS.some((d) => d.id === x.target)) return 'duelo_escolta';
  return findMonsterById(x.target).monster.boss ? 'cacada_elite' : 'subjugacao';
}
/** Os seis primeiros exemplos vêm do GDD; os demais completam o mural e são propostas. */
export const CONTRACTS: Contract[] = [
  k('slimes', 'Praga nos Campos', 'Verena', 'F', 'kill', 'slime_azul', 5, 60, 40, 15),
  k('forge', 'Encomenda da Forja', 'Verena', 'F', 'deliver', 'minerio_de_cobre', 15, 140, 90, 30),
  k('ruins', 'Ameaça nas Ruínas', 'Verena', 'D', 'kill', 'minotauro_de_pedra', 1, 550, 420, 90, 5),
  k('lotus', 'Colheita sob Gelo', 'Kaelis', 'C', 'deliver', 'lotus_glacial', 25, 950, 750, 140, 10),
  k('road', 'Estrada Segura', 'Kaelis', 'B', 'kill', 'bandido_renegado', 4, 1800, 1400, 240, 18),
  k('ignis', 'O Flagelo de Drakkar', 'Zarik', 'S', 'kill', 'ignis_dragao_imperador', 1, 15000, 12000, 1200, 80),
  k('wolves', 'Uivos no Vale', 'Verena', 'F', 'kill', 'lobo_cinzento', 6, 110, 80, 25),
  k('bread', 'Mantimentos da Patrulha', 'Verena', 'E', 'deliver', 'pao_de_viagem', 5, 180, 140, 40),
  k('goblins', 'Batedores no Bosque', 'Verena', 'E', 'kill', 'goblin_batedor', 6, 260, 220, 55),
  k('yeti', 'Pegadas na Neve', 'Kaelis', 'C', 'kill', 'yeti_das_neves', 4, 900, 800, 150, 10),
  k('hounds', 'Cinzas Inquietas', 'Zarik', 'S', 'kill', 'cao_infernal', 8, 4200, 3800, 400, 30),
  k('hydra', 'Coração sob o Gelo', 'Kaelis', 'B', 'kill', 'hidra_criogenica', 1, 3200, 2600, 380, 30),
  k('rival', 'Escolta da Caravana', 'Verena', 'E', 'kill', 'mercenario_rival', 1, 220, 200, 60),
  k('raiders', 'Procurado: Salteadores', 'Kaelis', 'C', 'kill', 'lider_dos_salteadores', 1, 1100, 900, 170, 12),
  k('bounty', 'Duelo na Fronteira', 'Zarik', 'S', 'kill', 'cacadora_de_recompensas', 1, 5200, 4500, 450, 35),
  // Contratos por espécie/elemento (Opção 2, Fase 4): o alvo é a espécie ou
  // o elemento — qualquer monstro que confira conta (ver `recordKill`).
  k('feras', 'Feras à Solta', 'Verena', 'F', 'kill', 'fera', 6, 130, 100, 30, 0, { species: 'fera' }),
  k('mortos', 'Mortos que Andam', 'Verena', 'D', 'kill', 'morto_vivo', 3, 420, 340, 75, 0, { species: 'morto_vivo' }),
  k('aguas', 'Maré Hostil', 'Kaelis', 'C', 'kill', 'agua', 4, 1000, 850, 160, 0, { element: 'agua' }),
  k('demonios', 'Filhos do Abismo', 'Zarik', 'B', 'kill', 'demonio', 4, 2600, 2200, 300, 0, { species: 'demonio' }),
];
export const ROTATION_MS = 6 * 3600_000;
export const window6h = (now: number) => Math.floor(now / ROTATION_MS);
const rankIndex = (r: Rank) => RANKS.indexOf(r);
export const contractLimit = (c: Character) => (rankIndex(c.guildRank) >= rankIndex('D') ? 3 : 2);
export const contractById = (id: string) => CONTRACTS.find((x) => x.id === id)!;

export const BOARD_SIZE = 5;
const REFRESH_FEE: Record<City, number> = { Verena: 30, Kaelis: 150, Zarik: 600 };
const refreshCount = (c: Character, now: number) => (c.boardRefresh?.window === window6h(now) ? c.boardRefresh.count : 0);
/** A taxa sobe a cada atualização dentro da mesma rotação. */
export const refreshFee = (c: Character, now = Date.now()) => REFRESH_FEE[c.city] * (refreshCount(c, now) + 1);

/** Mural da cidade: contratos aceitos e uma seleção da rotação atual, com variedade de categorias. */
export function board(c: Character, now = Date.now()) {
  if (c.guildRank === 'Sem registro') return [];
  const eligible = CONTRACTS.filter((x) => x.city === c.city && rankIndex(x.rank) <= rankIndex(c.guildRank) + 1);
  const rng = seeded(window6h(now) * 31 + refreshCount(c, now) * 7919 + c.city.length);
  const shuffled = eligible.map((x) => ({ x, order: rng() })).sort((a, b) => a.order - b.order).map((a) => a.x);
  const varied = shuffled.filter((x, i) => shuffled.findIndex((y) => categoryOf(y) === categoryOf(x)) === i);
  const picked = new Set([...varied, ...shuffled.filter((x) => !varied.includes(x))].slice(0, BOARD_SIZE).map((x) => x.id));
  return eligible
    .filter((x) => picked.has(x.id) || c.contracts.some((a) => a.id === x.id))
    .map((contract) => ({ contract, active: c.contracts.find((a) => a.id === contract.id), done: c.contractsDone[contract.id] === window6h(now) }));
}
export function refreshBoard(c: Character, now = Date.now()): Character {
  if (c.guildRank === 'Sem registro') throw Error(t('core.error.guild_register_first'));
  const fee = refreshFee(c, now);
  if (c.gold < fee) throw Error(t('core.error.no_gold'));
  // Contratos já resgatados continuam concluídos até a rotação: atualizar troca a seleção, não repete recompensas.
  return { ...addGold(c, -fee, { key: 'wallet.board_refresh' }), boardRefresh: { window: window6h(now), count: refreshCount(c, now) + 1 } };
}
export function register(c: Character): Character {
  if (c.city !== 'Verena') throw Error(t('core.error.guild_verena'));
  if (c.level < 1) throw Error(t('core.error.guild_level1'));
  return { ...c, guildRank: 'F', guildMerit: 0 };
}
export function accept(c: Character, id: string, now = Date.now()): Character {
  const entry = board(c, now).find((x) => x.contract.id === id);
  if (!entry) throw Error(t('core.error.contract_unavailable'));
  if (entry.active || entry.done) throw Error(t('core.error.contract_done_rotation'));
  if (c.contracts.length >= contractLimit(c)) throw Error(t('core.error.contract_limit', { limit: contractLimit(c), count: c.contracts.length }));
  return { ...c, contracts: [...c.contracts, { id, progress: 0 }] };
}
export const abandon = (c: Character, id: string): Character => ({ ...c, contracts: c.contracts.filter((x) => x.id !== id) });
export function progressOf(c: Character, id: string) {
  const x = contractById(id);
  return Math.min(x.amount, x.kind === 'deliver' ? countItem(c, x.target) : (c.contracts.find((a) => a.id === id)?.progress ?? 0));
}
const readyNotice = (c: Character, x: Contract) => notice(c, x.seals ? 'guild.ready.seals' : 'guild.ready', 'guild', 2, { contract: x.id, gold: x.gold, xp: x.xp, merit: x.merit, seals: x.seals }, 'guilda');
/** Contratos de entrega ficam prontos quando os itens chegam à bolsa; avisa uma vez. */
export function checkDeliveries(c: Character): Character {
  let n = c;
  let changed = false;
  const contracts = c.contracts.map((a) => {
    const x = contractById(a.id);
    if (x.kind !== 'deliver') return a;
    const ready = progressOf(c, a.id) >= x.amount;
    if (ready === !!a.notified) return a;
    changed = true;
    if (ready) n = readyNotice(n, x);
    return { ...a, notified: ready };
  });
  return changed ? { ...n, contracts } : c;
}
/** Abate registrado: o contrato casa pelo nome exato do monstro (comportamento
 * antigo, preservado) ou pela espécie/elemento do abatido (Opção 2, Fase 4) —
 * um contrato de espécie/elemento aceita qualquer monstro que confira. */
export function recordKill(c: Character, monsterId: string): Character {
  let n = c;
  const killed = findMonsterById(monsterId).monster;
  const contracts = c.contracts.map((a) => {
    const x = contractById(a.id);
    if (x.kind !== 'kill' || a.progress >= x.amount) return a;
    const match = x.target === monsterId || (x.species !== undefined && killed.species === x.species) || (x.element !== undefined && killed.element === x.element);
    if (!match) return a;
    if (a.progress + 1 === x.amount) n = readyNotice(n, x);
    return { ...a, progress: a.progress + 1 };
  });
  return { ...n, contracts };
}
export function claim(c: Character, id: string, now = Date.now()): Character {
  const x = contractById(id);
  if (!c.contracts.some((a) => a.id === id)) throw Error(t('core.error.contract_accept_first'));
  if (progressOf(c, id) < x.amount) throw Error(t('core.error.contract_not_done'));
  let n = x.kind === 'deliver' ? removeItem(c, x.target, x.amount) : c;
  const gold = Math.floor(x.gold * (c.goddessBonus === 'wealth' ? 1.12 : 1));
  const merit = Math.floor(x.merit * (c.guildRank === 'S' ? 1.1 : 1));
  n = addGold(n, gold, { key: 'wallet.contract', params: { contract: x.id } });
  n = { ...abandon(n, id), guildMerit: n.guildMerit + merit, seals: n.seals + x.seals, contractsDone: { ...n.contractsDone, [id]: window6h(now) } };
  n = countStats(addXp(n, x.xp).character, { contracts: 1 });
  return notice(n, 'guild.completed', 'guild', 2, { contract: x.id, gold, xp: x.xp, merit });
}
export function nextPromotion(c: Character) {
  const rank = c.guildRank === 'Sem registro' ? undefined : RANKS[rankIndex(c.guildRank) + 1];
  if (!rank) return undefined;
  const p = PROMOTIONS[rank];
  return { rank, ...p, benefit: promotionBenefit(rank), ready: c.level >= p.level && c.guildMerit >= p.merit };
}
/** Caçada comum ou exame: a vitória atualiza contratos e, no exame, o Rank.
 * A postura de batalha (Opção 2, Fase 2) pode vir por parâmetro ou do save. */
export function hunt(c: Character, monsterId: string, exam = false, rng: Rng = Math.random, posture?: BattlePosture) {
  const p = exam ? nextPromotion(c) : undefined;
  if (exam && (!p?.ready || p.exam !== monsterId)) throw Error(t('core.error.exam_locked'));
  const foe = findMonsterById(monsterId).monster;
  if (foe.duel && !c.contracts.some((a) => contractById(a.id).target === monsterId && contractById(a.id).city === c.city)) throw Error(t('core.error.duel_needs_contract'));
  // Cooldown global do chefe (Luta Contínua, Lote 2 — GDD 0.6.30, decisão
  // D11): uma luta contra qualquer chefe trava TODOS os chefes por 12 h,
  // contadas do início da luta, ganhe ou perca (a tentativa bloqueada não
  // reinicia o relógio — o `bossFoughtAt` só é gravado quando a luta começa).
  if (foe.boss) {
    const left = bossCooldownLeft(c);
    if (left > 0) throw Error(t('core.error.boss_cooldown', { time: formatCooldown(left) }));
  }
  const r = fight(foe.boss ? { ...c, bossFoughtAt: Date.now() } : c, monsterId, rng, posture);
  if (r.outcome !== 'victory') return r;
  // Skins das Waifus (GDD 0.6.36): a vitória manual conta para as missões
  // de skin aceitas da companheira equipada (vitórias, região, chefe).
  let n = recordSkinProgress(recordKill(r.character, monsterId), monsterId, true);
  if (p) {
    n = notice({ ...n, guildRank: p.rank }, 'guild.promoted', 'guild', 2, { rank: p.rank }, 'guilda');
    r.summary.push(t('core.guild.promoted', { rank: p.rank }));
  }
  return { ...r, character: n };
}
/** Pergaminho do Balcão de Selos: `id` é o ID do pergaminho; o nome exibido é
 * o item (`data.item.<slug do nome>`) e o rótulo vem de `data.scroll.<id>.label`. */
export const SCROLLS = [
  { id: 'atk', item: 'tonico_de_foco_marcial', stat: 'ATK' as const, value: 3, minutes: 60, cost: 15 },
  { id: 'xp', item: 'pergaminho_de_sabedoria', stat: 'XP' as const, value: 2, minutes: 120, cost: 20 },
  { id: 'luck', item: 'amuleto_da_fortuna', stat: 'luck' as const, value: 5, minutes: 60, cost: 25 },
];
export function buyScroll(c: Character, id: string, now = Date.now()): Character {
  const s = SCROLLS.find((x) => x.id === id)!;
  if (c.seals < s.cost) throw Error(t('core.error.no_seals'));
  return addEffect({ ...c, seals: c.seals - s.cost }, s.id, s.stat, s.value, s.minutes, now);
}
