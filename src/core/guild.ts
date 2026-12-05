/** Guilda dos Aventureiros: registro, mural, contratos rastreados, exames de rank e selos. */
import type { Character, City, Rank } from './types';
import { addGold, addXp, countItem, notice, removeItem } from './rules';
import { fight, type Rng } from './combat';

export const RANKS: Rank[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
export const PROMOTIONS: Record<string, { level: number; merit: number; exam: string; benefit: string }> = {
  E: { level: 10, merit: 150, exam: 'Instrutor Novato', benefit: '5% de desconto na Taverna e Hospedaria' },
  D: { level: 22, merit: 500, exam: 'Javali Blindado Alfa', benefit: '3º contrato simultâneo' },
  C: { level: 36, merit: 1200, exam: 'Examinador de Kaelis', benefit: 'Contratos de Kaelis' },
  B: { level: 50, merit: 2800, exam: 'Grifo Real', benefit: '10% de desconto na Taverna e Hospedaria' },
  A: { level: 65, merit: 5500, exam: 'Comandante da Guilda', benefit: 'Autorização para viajar a Zarik' },
  S: { level: 85, merit: 12000, exam: 'Dragão Vermelho Jovem', benefit: '+10% de PMG' },
};
export interface Contract { id: string; name: string; city: City; rank: Rank; kind: 'kill' | 'deliver'; target: string; amount: number; gold: number; xp: number; merit: number; seals: number; }
const k = (id: string, name: string, city: City, rank: Rank, kind: Contract['kind'], target: string, amount: number, gold: number, xp: number, merit: number, seals = 0): Contract => ({ id, name, city, rank, kind, target, amount, gold, xp, merit, seals });
/** Os seis primeiros exemplos vêm do GDD; os demais completam o mural e são propostas. */
export const CONTRACTS: Contract[] = [
  k('slimes', 'Praga nos Campos', 'Verena', 'F', 'kill', 'Slime Azul', 5, 60, 40, 15),
  k('forge', 'Encomenda da Forja', 'Verena', 'F', 'deliver', 'Minério de Cobre', 15, 140, 90, 30),
  k('ruins', 'Ameaça nas Ruínas', 'Verena', 'D', 'kill', 'Minotauro de Pedra', 1, 550, 420, 90, 5),
  k('lotus', 'Colheita sob Gelo', 'Kaelis', 'C', 'deliver', 'Lótus Glacial', 25, 950, 750, 140, 10),
  k('road', 'Estrada Segura', 'Kaelis', 'B', 'kill', 'Bandido Renegado', 4, 1800, 1400, 240, 18),
  k('ignis', 'O Flagelo de Drakkar', 'Zarik', 'S', 'kill', 'Ignis, Dragão Imperador', 1, 15000, 12000, 1200, 80),
  k('wolves', 'Uivos no Vale', 'Verena', 'F', 'kill', 'Lobo Cinzento', 6, 110, 80, 25),
  k('bread', 'Mantimentos da Patrulha', 'Verena', 'E', 'deliver', 'Pão de Viagem', 5, 180, 140, 40),
  k('goblins', 'Batedores no Bosque', 'Verena', 'E', 'kill', 'Goblin Batedor', 6, 260, 220, 55),
  k('yeti', 'Pegadas na Neve', 'Kaelis', 'C', 'kill', 'Yeti das Neves', 4, 900, 800, 150, 10),
  k('hounds', 'Cinzas Inquietas', 'Zarik', 'S', 'kill', 'Cão Infernal', 8, 4200, 3800, 400, 30),
];
export const ROTATION_MS = 6 * 3600_000;
const window6h = (now: number) => Math.floor(now / ROTATION_MS);
const rankIndex = (r: Rank) => RANKS.indexOf(r);
export const contractLimit = (c: Character) => (rankIndex(c.guildRank) >= rankIndex('D') ? 3 : 2);
export const contractById = (id: string) => CONTRACTS.find((x) => x.id === id)!;

export function board(c: Character, now = Date.now()) {
  if (c.guildRank === 'Sem registro') return [];
  return CONTRACTS.filter((x) => x.city === c.city && rankIndex(x.rank) <= rankIndex(c.guildRank) + 1).map((contract) => ({
    contract,
    active: c.contracts.find((a) => a.id === contract.id),
    done: c.contractsDone[contract.id] === window6h(now),
  }));
}
export function register(c: Character): Character {
  if (c.city !== 'Verena') throw Error('O registro é feito em Verena.');
  if (c.level < 1) throw Error('O registro exige nível 1.');
  return { ...c, guildRank: 'F', guildMerit: 0 };
}
export function accept(c: Character, id: string, now = Date.now()): Character {
  const entry = board(c, now).find((x) => x.contract.id === id);
  if (!entry) throw Error('Contrato indisponível.');
  if (entry.active || entry.done) throw Error('Contrato já aceito ou concluído nesta rotação.');
  if (c.contracts.length >= contractLimit(c)) throw Error(`Limite de ${contractLimit(c)} contratos ativos.`);
  return { ...c, contracts: [...c.contracts, { id, progress: 0 }] };
}
export const abandon = (c: Character, id: string): Character => ({ ...c, contracts: c.contracts.filter((x) => x.id !== id) });
export function progressOf(c: Character, id: string) {
  const x = contractById(id);
  return Math.min(x.amount, x.kind === 'deliver' ? countItem(c, x.target) : (c.contracts.find((a) => a.id === id)?.progress ?? 0));
}
export function recordKill(c: Character, monster: string): Character {
  let n = c;
  const contracts = c.contracts.map((a) => {
    const x = contractById(a.id);
    if (x.kind !== 'kill' || x.target !== monster || a.progress >= x.amount) return a;
    if (a.progress + 1 === x.amount) n = notice(n, 'guild.ready', 'Guilda & Caça', 2, { contract: x.name }, 'guilda');
    return { ...a, progress: a.progress + 1 };
  });
  return { ...n, contracts };
}
export function claim(c: Character, id: string, now = Date.now()): Character {
  const x = contractById(id);
  if (!c.contracts.some((a) => a.id === id)) throw Error('Aceite o contrato primeiro.');
  if (progressOf(c, id) < x.amount) throw Error('Objetivo ainda não concluído.');
  let n = x.kind === 'deliver' ? removeItem(c, x.target, x.amount) : c;
  const gold = Math.floor(x.gold * (c.goddessBonus === 'wealth' ? 1.12 : 1));
  const merit = Math.floor(x.merit * (c.guildRank === 'S' ? 1.1 : 1));
  n = addGold(n, gold, `Contrato: ${x.name}`);
  n = { ...abandon(n, id), guildMerit: n.guildMerit + merit, seals: n.seals + x.seals, contractsDone: { ...n.contractsDone, [id]: window6h(now) } };
  n = addXp(n, x.xp).character;
  return notice(n, 'guild.completed', 'Guilda & Caça', 2, { contract: x.name, gold, xp: x.xp, merit });
}
export function nextPromotion(c: Character) {
  const rank = c.guildRank === 'Sem registro' ? undefined : RANKS[rankIndex(c.guildRank) + 1];
  if (!rank) return undefined;
  const p = PROMOTIONS[rank];
  return { rank, ...p, ready: c.level >= p.level && c.guildMerit >= p.merit };
}
/** Caçada comum ou exame: a vitória atualiza contratos e, no exame, o Rank. */
export function hunt(c: Character, monster: string, exam = false, rng: Rng = Math.random) {
  const p = exam ? nextPromotion(c) : undefined;
  if (exam && (!p?.ready || p.exam !== monster)) throw Error('Exame ainda não liberado.');
  const r = fight(c, monster, rng);
  if (r.outcome !== 'victory') return r;
  let n = recordKill(r.character, monster);
  if (p) {
    n = notice({ ...n, guildRank: p.rank }, 'guild.promoted', 'Guilda & Caça', 2, { rank: p.rank }, 'guilda');
    r.summary.push(`Promovido ao Rank ${p.rank}!`);
  }
  return { ...r, character: n };
}
export const SCROLLS = [
  { id: 'atk', name: 'Tônico de Foco Marcial', stat: 'ATK' as const, value: 3, minutes: 60, cost: 15, label: '+3% ATK por 60 min' },
  { id: 'xp', name: 'Pergaminho de Sabedoria', stat: 'XP' as const, value: 2, minutes: 120, cost: 20, label: '+2% XP por 120 min' },
  { id: 'luck', name: 'Amuleto da Fortuna', stat: 'Sorte' as const, value: 5, minutes: 60, cost: 25, label: '+5 de Sorte por 60 min' },
];
export function buyScroll(c: Character, id: string, now = Date.now()): Character {
  const s = SCROLLS.find((x) => x.id === id)!;
  if (c.seals < s.cost) throw Error('Selos insuficientes.');
  // Comprar de novo renova o tempo em vez de acumular o bônus.
  const others = c.activeEffects.filter((e) => e.name !== s.name);
  return { ...c, seals: c.seals - s.cost, activeEffects: [...others, { name: s.name, stat: s.stat, value: s.value, endsAt: now + s.minutes * 60_000 }] };
}
